import { env, isOpenAIConfigured } from '../config/env.js';
import type { AiRecommendationResult, CanonicalProduct, NormalizedListing } from '../types/index.js';
import { productService } from './productService.js';
import { storageService } from './storageService.js';

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

function buildDeterministicRecommendation(
  product: CanonicalProduct,
  hasHistory: boolean,
  lowestObserved: number | null,
  reasonNote?: string
): AiRecommendationResult {
  const priced = product.listings.filter((l) => l.price !== null);
  const available = priced.filter((l) => l.availability !== 'out_of_stock');
  const pool = available.length > 0 ? available : priced;

  const sortedByEffectiveCost = [...pool].sort((a, b) => {
    const costA = (a.price ?? Infinity) + (a.deliveryCharge ?? 0);
    const costB = (b.price ?? Infinity) + (b.deliveryCharge ?? 0);
    if (costA !== costB) return costA - costB;
    return (b.rating ?? 0) - (a.rating ?? 0);
  });

  const best = sortedByEffectiveCost[0] ?? null;
  const second = sortedByEffectiveCost[1] ?? null;
  const savingsVsNext =
    best && second && best.price !== null && second.price !== null
      ? Math.max(0, second.price - best.price)
      : 0;

  const missingDataNotices: string[] = [];
  if (product.hasDemoListings && !product.hasLiveListings) {
    missingDataNotices.push(
      'Prices shown are from BuyWise Demo Catalog; retailer buttons open live store pages to verify checkout pricing.'
    );
  }
  if (!best) {
    missingDataNotices.push(
      'Live INR prices are not available for this open-catalog item; click any retailer button to check current store pricing.'
    );
  }
  if (!hasHistory) {
    missingDataNotices.push(
      'Verified historical price series is still building.'
    );
  }

  const considerations: string[] = [];
  if (best && best.price !== null) {
    considerations.push(
      `Variant matched: ${product.variant} — compared strictly against identical specifications.`
    );
    if (best.discountPercentage) {
      considerations.push(
        `${best.retailer} lists a ${best.discountPercentage}% discount off MRP (${formatInr(best.originalPrice ?? best.price)}).`
      );
    }
    if (best.deliveryInfo) {
      considerations.push(`Delivery: ${best.deliveryInfo}.`);
    }
    if (best.returnPolicy) {
      considerations.push(`Return Policy: ${best.returnPolicy}.`);
    }
    if (lowestObserved !== null && best.price > lowestObserved) {
      considerations.push(
        `Current lowest (${formatInr(best.price)}) is ${formatInr(best.price - lowestObserved)} above the lowest verified observed price (${formatInr(lowestObserved)}).`
      );
    }
  }

  let explanation = 'Open any connected Indian retailer store below to view live pricing and stock.';
  if (best && best.price !== null) {
    const baseExplanation =
      second && second.price !== null && savingsVsNext > 0
        ? `${best.retailer} offers the lowest matching price at ${formatInr(best.price)} for ${product.title}, saving ${formatInr(savingsVsNext)} compared with ${second.retailer} (${formatInr(second.price)}).`
        : `${best.retailer} currently has the best matching offer at ${formatInr(best.price)} for ${product.title}.`;
    explanation = reasonNote ? `${baseExplanation} (${reasonNote})` : baseExplanation;
  }

  const highestRated = [...pool].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))[0];
  const bestValueForMoney =
    best && best.price !== null
      ? highestRated &&
        highestRated.price !== null &&
        highestRated.retailerSlug !== best.retailerSlug &&
        (highestRated.rating ?? 0) > (best.rating ?? 0)
        ? `${best.retailer} wins on price (${formatInr(best.price)}), while ${highestRated.retailer} carries a higher rating (${highestRated.rating}/5) at ${formatInr(highestRated.price)}.`
        : `${best.retailer} delivers the strongest overall value at ${formatInr(best.price)}.`
      : 'Click a store link below to compare live Indian retailer pricing.';

  return {
    productId: product.id,
    productTitle: product.title,
    variant: product.variant,
    mode: 'deterministic_fallback',
    dataSourceNotice: product.hasLiveListings
      ? 'Analyzed from verified live retailer listings.'
      : 'DEMO MODE: Analyzed from sample catalog data with live store links.',
    bestOverallDeal:
      best && best.price !== null
        ? {
            retailer: best.retailer,
            retailerSlug: best.retailerSlug,
            price: best.price,
            savingsVsNext,
            productUrl: best.productUrl,
            linkType: best.linkType,
            verificationStatus: best.verificationStatus,
            source: best.source,
          }
        : null,
    lowestPriceDeal:
      best && best.price !== null
        ? {
            retailer: best.retailer,
            price: best.price,
            source: best.source,
          }
        : null,
    bestValueForMoney,
    explanation,
    considerations,
    missingDataNotices,
  };
}

async function callOpenAI(messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>, jsonMode = false): Promise<string | null> {
  if (!isOpenAIConfigured()) return null;

  try {
    const res = await fetch(`${env.openaiBaseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.openaiApiKey}`,
      },
      body: JSON.stringify({
        model: env.openaiModel,
        messages,
        temperature: 0.2,
        ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) return null;

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return data.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  }
}

export const aiService = {
  async recommendForProduct(productId: string): Promise<AiRecommendationResult | null> {
    const product = await productService.getProductById(productId);
    if (!product) return null;

    const history = await productService.getProductPriceHistory(productId, 90);
    const deterministic = buildDeterministicRecommendation(
      product,
      history.hasEnoughData,
      history.stats?.lowestPrice ?? null
    );

    if (!isOpenAIConfigured()) {
      return deterministic;
    }

    const contextPayload = {
      product: {
        id: product.id,
        title: product.title,
        brand: product.brand,
        variant: product.variant,
        specs: product.specs,
        hasLiveListings: product.hasLiveListings,
        hasDemoListings: product.hasDemoListings,
      },
      listings: product.listings.map((l: NormalizedListing) => ({
        retailer: l.retailer,
        price: l.price,
        originalPrice: l.originalPrice,
        discountPercentage: l.discountPercentage,
        availability: l.availability,
        rating: l.rating,
        reviewCount: l.reviewCount,
        deliveryInfo: l.deliveryInfo,
        deliveryCharge: l.deliveryCharge,
        returnPolicy: l.returnPolicy,
        source: l.source,
      })),
      priceHistory: history,
    };

    const prompt = [
      'You are BuyWise AI, an impartial Indian e-commerce deal analyst.',
      'STRICT RULES:',
      '1. NEVER invent or estimate prices, discounts, availability, delivery fees, seller ratings, URLs, or historical prices.',
      '2. Only cite values present in the JSON context below.',
      '3. If listings have source="demo", explicitly note that they are sample/demo data.',
      '4. If priceHistory.hasEnoughData is false, state that historical price data is still building.',
      'Return JSON with keys: bestValueForMoney (string), explanation (string), considerations (string[]), missingDataNotices (string[]).',
      `Context: ${JSON.stringify(contextPayload)}`,
    ].join('\n');

    const raw = await callOpenAI([{ role: 'user', content: prompt }], true);
    if (!raw) return deterministic;

    try {
      const parsed = JSON.parse(raw) as {
        bestValueForMoney?: string;
        explanation?: string;
        considerations?: string[];
        missingDataNotices?: string[];
      };
      return {
        ...deterministic,
        mode: 'llm',
        dataSourceNotice: product.hasLiveListings
          ? `AI analysis powered by ${env.openaiModel} using verified live listings.`
          : `DEMO MODE: AI analysis powered by ${env.openaiModel} using sample catalog data.`,
        bestValueForMoney: parsed.bestValueForMoney || deterministic.bestValueForMoney,
        explanation: parsed.explanation || deterministic.explanation,
        considerations:
          Array.isArray(parsed.considerations) && parsed.considerations.length > 0
            ? parsed.considerations
            : deterministic.considerations,
        missingDataNotices:
          Array.isArray(parsed.missingDataNotices) && parsed.missingDataNotices.length > 0
            ? parsed.missingDataNotices
            : deterministic.missingDataNotices,
      };
    } catch {
      return deterministic;
    }
  },

  async chat(params: {
    message: string;
    productId?: string;
    conversationId?: string;
    userId?: string | null;
    history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  }) {
    const query = params.message.trim();
    const searchResults = await productService.searchProducts({ query, limit: 5 });
    const focusedProduct = params.productId
      ? await productService.getProductById(params.productId)
      : null;

    const contextProducts = [
      ...(focusedProduct ? [focusedProduct] : []),
      ...searchResults.items.filter((p) => p.id !== focusedProduct?.id),
    ].slice(0, 5);

    const finalContext =
      contextProducts.length > 0
        ? contextProducts
        : searchResults.relatedSuggestions.length > 0
          ? searchResults.relatedSuggestions.slice(0, 4)
          : (await productService.getTrendingDeals()).slice(0, 4);

    const compactContext = finalContext.map((p) => ({
      id: p.id,
      title: p.title,
      brand: p.brand,
      variant: p.variant,
      lowestPrice: p.lowestPrice,
      bestRetailer: p.bestRetailer,
      priceSpread: p.priceSpread,
      hasLiveListings: p.hasLiveListings,
      listings: p.listings.map((l) => ({
        retailer: l.retailer,
        price: l.price,
        originalPrice: l.originalPrice,
        discountPercentage: l.discountPercentage,
        availability: l.availability,
        rating: l.rating,
        returnPolicy: l.returnPolicy,
        source: l.source,
      })),
    }));

    let reply = '';
    let mode: 'llm' | 'deterministic_fallback' = 'deterministic_fallback';

    if (isOpenAIConfigured()) {
      const systemPrompt = [
        'You are BuyWise AI, a helpful Indian shopping intelligence assistant.',
        'STRICT GROUNDING RULES:',
        '- Use ONLY the product data provided in the JSON context below.',
        '- NEVER invent prices, discounts, ratings, delivery dates, URLs, or historical prices.',
        '- Format prices in Indian Rupees (₹). Keep answers clear and concise.',
        `RETRIEVED CATALOG CONTEXT:\n${JSON.stringify(compactContext)}`,
      ].join('\n');

      const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
        { role: 'system', content: systemPrompt },
        ...(params.history || []).slice(-6),
        { role: 'user', content: query },
      ];

      const aiText = await callOpenAI(messages, false);
      if (aiText) {
        reply = aiText;
        mode = 'llm';
      }
    }

    if (!reply) {
      if (finalContext.length === 0) {
        reply =
          'No matching products were found in the catalog. Try searching for bedsheet, coffee maker, iPhone 17, Samsung Galaxy S25, Nike Pegasus 41, or Sony WH-1000XM5.';
      } else {
        const lines = finalContext.slice(0, 3).map((p) => {
          const best = p.listings[0];
          const second = p.listings[1];
          const diffText =
            best && second && best.price !== null && second.price !== null && second.price > best.price
              ? ` (saves ${formatInr(second.price - best.price)} vs ${second.retailer})`
              : '';
          return `• ${p.title} (${p.variant}): Best offer on ${p.bestRetailer} at ${p.lowestPrice ? formatInr(p.lowestPrice) : 'Check Store'}${diffText} [${best?.source === 'live' ? 'VERIFIED' : 'DEMO'}]`;
        });
        const anyDemo = finalContext.some((p) => p.hasDemoListings && !p.hasLiveListings);
        reply = [
          'Based on retrieved BuyWise catalog data:',
          '',
          ...lines,
          '',
          anyDemo
            ? 'Note: Currently displaying DEMO catalog prices with direct retailer shopping links.'
            : 'All prices shown are from verified connected sources.',
        ].join('\n');
      }
    }

    const conversationId = await storageService.saveAiExchange(
      params.userId ?? null,
      params.conversationId ?? null,
      query,
      reply,
      params.productId
    );

    return {
      conversationId,
      reply,
      mode,
      referencedProducts: finalContext.map((p) => ({
        id: p.id,
        title: p.title,
        variant: p.variant,
        lowestPrice: p.lowestPrice,
        bestRetailer: p.bestRetailer,
      })),
    };
  },
};
