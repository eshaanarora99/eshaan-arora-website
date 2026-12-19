---
{"title":"Connect 4 AI","slug":"connect-4-ai","category":"AI · Interactive systems","description":"A browser-based Connect 4 game backed by three machine learning models you can play against directly.","tools":["JavaScript","Machine learning","Web development"],"image":"/assets/connect4-board.svg","image_alt":"Illustration of a six-row, seven-column Connect 4 board","featured":true,"status":"Play now"}
---
## Overview

Connect 4 has simple rules, which makes it a good sandbox for testing how different machine learning architectures play the same game. I built this web app so anyone can pick an opponent, choose who goes first, and play a full match in the browser.

[Play Connect 4 →](/connect4/)

## What I built

The frontend is a lightweight HTML, CSS, and JavaScript board that handles game rules, turn tracking, and win detection locally, while the AI opponents run on a separate backend API. Your win, loss, and draw record is saved in local browser storage both per opponent and overall, and you can reset or resign at any point.

## The three opponents

| Mode | Opponent |
| --- | --- |
| [Casual](/connect4/play-transformer/) | Transformer |
| [Challenge](/connect4/play-cnn/) | Convolutional neural network (CNN) |
| [Insane](/connect4/play-policy-gradient/) | Policy gradient |

Each mode connects to a different model family on the backend: a CNN geared toward spatial board patterns, a transformer that attends across board positions, and a policy-gradient model trained to select actions directly.

## How a turn works

The board is stored as a six-by-seven grid. When you click a column, the browser drops your piece into the lowest open slot, checks for four in a row, and sends the updated board state to the selected backend endpoint to get the opponent's move.

![A move travels from the browser board to the AI service and back](/assets/connect4-flow.svg)

Keeping inference on a separate backend keeps the site static and fast to load while still running full models behind the scenes.

## Trade-offs and fallback behavior

Because move inference runs remotely, the game depends on the backend API being reachable. If the service is temporarily offline or returns an error, the frontend falls back to a random legal move so a match doesn't freeze. Those fallback moves aren't coming from the selected model.

## Possible next steps

If I revisit this project, I'd like to run a structured head-to-head benchmark across the three opponents (alternating who moves first and excluding fallback moves), surface connection/fallback status more clearly in the UI, and reduce move latency.

## Links

- [Choose an opponent and play](/connect4/)
- [How to play and mode overview](/connect4/training-methodology/)
- [Frontend game code on GitHub](https://github.com/eshaanarora99/eshaan-arora-website/blob/main/connect4/assets/connect4.js)
