---
{"title":"ScanSense AI","slug":"scansense-ai","category":"Applied ML · Computer vision","description":"A computer vision project using ResNet to test visual item recognition for retail self-checkout.","tools":["Computer vision","ResNet"],"status":"Project & essay"}
---
## Overview

Self-checkout relies on shoppers scanning barcodes manually or looking up produce codes by hand. ScanSense AI looks at whether an image classification model can recognize grocery and retail items directly from a camera feed to speed up that process.

## Approach

The project uses ResNet, a convolutional neural network architecture, to classify product images. The goal was to test how a standard image classification pipeline behaves when applied to an everyday retail checkout setting.

## Practical challenges

In a real store, visual recognition has to deal with inconsistent lighting, rotated or partially blocked items, new packaging, and products that aren't in the training set. Classification accuracy is only part of making the system usable; the checkout flow also needs a clean way to handle low-confidence predictions without slowing the shopper down.

I wrote up the broader takeaways and product considerations in an accompanying Substack post.

## Essay

[Bagged, Tagged, and Identified: The Future of Self-Checkout with AI](https://earora.substack.com/p/bagged-tagged-and-identified-the).
