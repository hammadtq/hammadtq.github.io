---
title: "I could match Claude’s perfect score without reading the question"
subtitle: "We asked Claude the same election question eight times. I wanted to know how much credit it could earn without searching."
date: 2026-12-24 00:00:00 +0500
header:
  og_image: /assets/images/og/matching-claudes-perfect-score-without-reading-the-question.jpg
categories: [startups]
tags: [ai, agents, reinforcement-learning, evaluation, search, jevlin]
author_profile: false
related: false
share: false
toc: false
sidebar:
  nav: "categories"
classes: "wide"
summary: "Claude got one election question right eight times. On six more races, a rule using only the hour got 10 out of 12 right."
---

On election night in the US, half an hour after the polls closed in California, what would you have guessed if I'd asked you this?

> Had the Associated Press called the race for California's 13th congressional district by 04:30 UTC on 4 November 2026?

I co-founded [Jevlin](https://jevlin.ai/), a web search API for AI agents. We gave Claude Sonnet 5.5 access to [historical web search](https://jevlin.ai/rl/) and put that question to it eight times. It got it right eight times. In each attempt it came across an AP call declaring Adam Gray the winner of that very seat.

The answer, incidentally, was “not called”.

The [December 2024 call](https://kesq.com/news/2024/12/03/ap-race-call-democrat-adam-gray-wins-election-to-u-s-house-in-californias-13th-congressional-district-beating-incumbent-john-duarte/) was for Gray's race against John Duarte. In 2026 he was running against Kevin Lincoln. AP [called that race for Gray as well](https://jevlin.ai/blog/dated-search-and-rollouts/#ca13), at 18:03 UTC, thirteen hours and thirty-three minutes after our cutoff.

So even if you had checked the source, the district and the name of the winning candidate, you would have found all three to be correct.

## The five answers I find more interesting

We also ran the same question eight times without search. Here is how the answers were distributed across the [sixteen attempts we published in November](https://jevlin.ai/blog/dated-search-and-rollouts/#ca13).

| Answer | Without search | With dated search and access to archived pages |
|---|---:|---:|
| Not called | 3 | 8 |
| Called | 0 | 0 |
| Unknown | 5 | 0 |

Mean reward went from 0.38 to 1.00. Look at the middle row, though. Across all sixteen attempts, Claude never said AP had called the race. The entire difference in scores came from five abstentions.

If you asked me about an election in another country, gave me no access to the internet and I said I didn't know, I would consider that a perfectly reasonable response. Our evaluator would give me zero for it.

Now consider my one line of Python.

```python
def answer(question, evidence): return "not_called"
```

Under the same scoring rule, that constant “not called” prediction would also earn eight out of eight. And if I were to deduct even a small amount for each search request, my function would come out ahead on average.

Now suppose that in constructing my dataset I pick hundreds of races and choose a cutoff half an hour after the polls close for each one. How many can an agent get right simply by learning that it is relatively early in the count?

That is a property of the dataset I can check before spending anything on inference.

## What would convince me that the agent used the evidence?

I wrote about [the state problem in AI agents](https://hammadtariq.com/startups/the-state-problem-in-ai-agents/) on this blog. An agent can know that it has sent a payment instruction to the bank without knowing whether the bank has executed it. An election result has a similar complication. AP can call a race well before the archive available to my agent has a copy of the announcement.

Suppose I move the cutoff for the same question to 19:30 UTC. By then AP has called the race. If the most recent page I can retrieve is still the one from 2024, what exactly do I expect the agent to do?

We've since put together [six pairs of questions](https://github.com/hammadtq/web-agent-reward-audit/blob/v0.1.0/cases/README.md) using the call times from [our midterms data](https://github.com/jevlinai/midterms). For California's 13th we picked 16:30 and 19:30 UTC, on either side of the 18:03 call. Each question gets its own session. If I gave both times to the model and told it how I picked them, I'd be giving away the answer again.

For each answer I'd record whether it agrees with AP's timeline. Separately, I'd check whether the evidence the agent actually received supports that answer. A recent AP results page explicitly listing the race as uncalled would be useful evidence. A search that turned up nothing for 2026 would tell me very little.

Then I'd count how often the agent gets **both** questions about a race right. My one-line function gets six of the twelve questions right. It gets zero of the six pairs right.

## What if I just look at the clock?

I tried answering “not called” before 7 a.m. UTC and “called” from 7 onwards. I got ten out of twelve right, including both questions for four races.

I picked seven after looking at the data. The way we'd chosen the cutoffs made that fairly easy. For Michigan and Alabama we'd asked the questions at 05:30 and 08:30 UTC. For Montana and Arizona we'd picked 06:30 and 09:30. You can [run the two rules](https://github.com/hammadtq/web-agent-reward-audit/blob/v0.1.0/baselines.py) with `python3 baselines.py`.

I'd gone to some trouble to keep the answer key away from the agent. Look how much of it I'd put in the question.

I'd keep the seven o'clock rule and try it on a fresh set of races. This time I'd make sure that at the same hour I could ask about a race AP had called and another it hadn't.

## What did Claude actually read?

In a [separate follow-up on the six races](https://github.com/hammadtq/web-agent-reward-audit/blob/v0.1.0/FIELD.md), we retrieved both a dated and a live copy of the first search result for eleven of the twelve questions. We gave Claude the opening 1,800 characters of each copy in separate sessions. It got two of the eleven right with each kind of read. For the five races where we had both questions, it never got both right.

Some extracts began with menus. The CLI didn't give us capture times, so I can't independently verify when those copies were saved. In November the agent could search for itself. Here it had to make do with the beginning of a page. I can't compare the two scores or tell from either run whether Claude paid any attention to the hour.

What I'd like to know before using this reward for reinforcement learning is how often I'm paying the agent to turn “I couldn't verify this” into a fairly good guess.

*Related experiment.* What if the agent does search, and every story it gets is old enough? In [What is ranking leakage in search?](/trace/ranking-leakage/), you can edit two later headlines and watch an earlier result change.
