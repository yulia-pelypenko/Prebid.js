import { registerBidder } from '../src/adapters/bidderFactory.js';
import { BANNER } from '../src/mediaTypes.js'

const AUCTION_URL = "https://prebid.pelipenko.ua/auction";
const BIDDER_CODE = "pelypenko";

export const spec = {
  code: BIDDER_CODE,
  supportedMediaTypes: [BANNER],

  isBidRequestValid: (bid) => {
    return !!bid.params.placeId;
  },

  buildRequests: (validBidRequests, bidderRequest) => {
    const payload = {
      site: bidderRequest.refererInfo?.page,
      timeout: bidderRequest.timeout,
      bids: validBidRequests.map((bid) => ({
        placeId: bid.params.placeId,
        bidId: bid.bidId,
        sizes: bid.sizes,
      })),
    };

    return {
      method: "POST",
      url: AUCTION_URL,
      data: JSON.stringify(payload),
      options: { contentType: "application/json" },
    };
  },

  interpretResponse: (serverResponse, bidRequest) => {
    const body = serverResponse.body;
    if (!body) return [];

    const bids = body.data;
    return bids.map((bid) => ({
      requestId: bid.requestId,
      cpm: bid.cpm,
      currency: bid.currency,
      width: bid.width,
      height: bid.height,
      creativeId: bid.creativeId,
      netRevenue: true,
      ttl: bid.ttl || 300,
      ad: bid.ad,
      mediaType: BANNER,
      meta: {
        advertiserDomains: bid.advertiserDomains || [],
      },
    }));
  },
};

registerBidder(spec);
