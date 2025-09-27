import { expect } from 'chai';
import { spec } from 'modules/pelypenkoBidAdapter.js';
import { newBidder } from 'src/adapters/bidderFactory';

describe('pelypenkoBidAdapter', function () {
  const adapter = newBidder(spec);

  const bids = [
    {
      bidder: 'pelypenko',
      params: {
        placeId: '12345',
        sizes: [[300, 250], [728, 90]],
      },
      adUnitCode: 'div-1',
      bidId: 'bid123',
      bidderRequestId: 'req1',
      auctionId: 'auc1',
      transactionId: 'txn1',
      sizes: [[300, 250], [728, 90]],
    },
    {
      bidder: 'pelypenko',
      params: {
        placeId: '67890',
        sizes: [[160, 600]],
      },
      adUnitCode: 'div-2',
      bidId: 'bid456',
      bidderRequestId: 'req1',
      auctionId: 'auc1',
      transactionId: 'txn2',
      sizes: [[160, 600]],
    },
  ];

  const bidderRequest = {
    bidderCode: 'pelypenko',
    auctionId: 'auc1',
    bidderRequestId: 'req1',
    bids,
    refererInfo: { page: 'https://example.com' },
    timeout: 1200,
  };

  const serverResponse = {
    body: {
      data: [
        {
          requestId: 'bid123',
          cpm: 1.5,
          currency: 'USD',
          width: 300,
          height: 250,
          creativeId: 'crea-111',
          ttl: 300,
          ad: '<div>ad markup 1</div>',
          advertiserDomains: ['advertiser1.com'],
        },
        {
          requestId: 'bid456',
          cpm: 0.9,
          currency: 'USD',
          width: 160,
          height: 600,
          creativeId: 'crea-222',
          ttl: 300,
          ad: '<div>ad markup 2</div>',
          advertiserDomains: ['advertiser2.com'],
        },
      ],
    },
  };

  describe('inherited functions', function () {
    it('exists and is a function', function () {
      expect(adapter.callBids).to.exist.and.to.be.a('function');
    });
  });

  describe('isBidRequestValid', function () {
    it('should return true if placeId exists', function () {
      expect(spec.isBidRequestValid(bids[0])).to.equal(true);
    });

    it('should return false if placeId is missing', function () {
      const invalidBid = { ...bids[0], params: {} };
      expect(spec.isBidRequestValid(invalidBid)).to.equal(false);
    });
  });

  describe('buildRequests', function () {
    it('should return a POST request', function () {
      const request = spec.buildRequests([bids[0]], bidderRequest);
      expect(request.method).to.equal('POST');
      expect(request.url).to.equal('https://prebid.pelipenko.ua/auction');
      expect(request.options.contentType).to.equal('application/json');
    });

    it('should include site, timeout and bids', function () {
      const request = spec.buildRequests(bids, bidderRequest);
      const payload = JSON.parse(request.data);

      expect(payload.site).to.equal('https://example.com');
      expect(payload.timeout).to.equal(1200);
      expect(payload.bids).to.be.an('array').that.has.lengthOf(2);
      expect(payload.bids[0]).to.have.keys(['placeId', 'bidId', 'sizes']);
    });
  });

  describe('interpretResponse', function () {
    it('should parse server response correctly', function () {
      const result = spec.interpretResponse(serverResponse, {});
      expect(result).to.be.an('array').that.has.lengthOf(2);

      const bid1 = result[0];
      expect(bid1.requestId).to.equal('bid123');
      expect(bid1.cpm).to.equal(1.5);
      expect(bid1.width).to.equal(300);
      expect(bid1.height).to.equal(250);
      expect(bid1.ad).to.equal('<div>ad markup 1</div>');
      expect(bid1.meta.advertiserDomains).to.deep.equal(['advertiser1.com']);

      const bid2 = result[1];
      expect(bid2.requestId).to.equal('bid456');
      expect(bid2.cpm).to.equal(0.9);
      expect(bid2.width).to.equal(160);
      expect(bid2.height).to.equal(600);
      expect(bid2.ad).to.equal('<div>ad markup 2</div>');
      expect(bid2.meta.advertiserDomains).to.deep.equal(['advertiser2.com']);
    });

    it('should return empty array when no body', function () {
      const result = spec.interpretResponse({ body: null }, {});
      expect(result).to.deep.equal([]);
    });
  });
});
