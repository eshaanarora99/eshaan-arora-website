---
{"title":"SS&C Financial AI Assistant","slug":"financial-ai-assistant","category":"Applied AI · Financial workflows","description":"UT Austin MSBA capstone project building a RAG-based financial risk assistant for SS&C Algorithmics.","tools":["RAG","Chroma DB","Reciprocal rank fusion"],"image":"/assets/retrieval-flow.svg","image_alt":"A question is used to retrieve relevant documents and generate an answer","featured":true,"status":"Team project"}
---
## Overview

For my UT Austin MSBA capstone, our team partnered with SS&C Algorithmics to build the Financial Risk Insight Engine. Financial risk analysts often have to pull context from scattered documents, metadata tables, and lists of risk factors before they can answer a leadership question. Our goal was to replace manual lookup with a conversational search and summary tool grounded in approved risk data.

## My role and team

I worked on the product and retrieval design alongside my teammates Soham Bidyadhar, Albert Nguyen, Kimberly Simmonds, and Isha Verma. Specifically, I focused on moving our knowledge store from in-memory storage to Chroma DB and iterating on the retrieval and answer workflow so responses stayed grounded in the underlying risk data.

## The core problem

Early in prototyping, we ran into two related issues: inconsistent source metadata and LLM hallucinations, where the model would occasionally cite risk factors that weren't in the master list. Fixing that meant cleaning and structuring the source data first, then tightening how documents were retrieved and ranked before generating an answer.

## Architecture

We built a retrieval-augmented generation (RAG) pipeline: when a user asks a question, the system pulls the most relevant records from a Chroma DB vector store, combines candidate results using reranking and reciprocal rank fusion, and passes that context along with chat history to generate a plain-language summary.

![An overview of the question, retrieval, and answer workflow](/assets/retrieval-flow.svg)

Adding chat history made follow-up questions practical, while reranking helped push the right source records to the top so the model had less room to drift.

## Takeaways

Retrieval quality alone isn't enough for a trustworthy financial tool. Even with reranking, the system still needs clear guardrails for incomplete source data so it flags gaps instead of inventing details. Evaluating both what gets retrieved and what the model actually writes back to the user turned out to be just as important as the initial prototype.
