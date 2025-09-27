# Overview

Module Name: Pelypenko Bid Adapter
Module Type: Bidder Adapter
Maintainer: yulia.pelypenko.work@gmail.com

Connects to **Pelypenko** exchange for bids.  
Supports **banner** media type.

---

# Sample Banner Ad Unit: For Publishers

```javascript
var adUnits = [
  {
    code: "pelypenko-div",
    mediaTypes: {
      banner: {
        sizes: [[300, 250], [728, 90]],
      },
    },
    bids: [
      {
        bidder: "pelypenko",
        params: {
          placeId: "12345",          // required
        }
      }
    ]
  }
];


