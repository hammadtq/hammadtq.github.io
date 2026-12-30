---
layout: none
---

var idx = lunr(function () {
  this.field('title')
  this.field('excerpt')
  this.field('categories')
  this.field('tags')
  this.ref('id')

  this.pipeline.remove(lunr.trimmer)

  for (var item in store) {
    this.add({
      title: store[item].title,
      excerpt: store[item].excerpt,
      categories: store[item].categories,
      tags: store[item].tags,
      id: item
    })
  }
});

$(document).ready(function () {
  var results = document.getElementById('results');
  var search = document.getElementById('search');
  if (!search || !results) return;

  search.addEventListener('input', function () {
    results.replaceChildren();
    var query = search.value.toLowerCase();
    if (!query.trim()) return;

    var matches = idx.query(function (q) {
      query.split(lunr.tokenizer.separator).forEach(function (term) {
        if (!term) return;
        q.term(term, { boost: 100 });
        if (!query.endsWith(' ')) {
          q.term(term, { usePipeline: false, wildcard: lunr.Query.wildcard.TRAILING, boost: 10 });
        }
        q.term(term, { usePipeline: false, editDistance: 1, boost: 1 });
      });
    });

    var list = document.createDocumentFragment();
    var count = document.createElement('p');
    count.className = 'results__found';
    count.textContent = matches.length
      ? matches.length + (matches.length === 1 ? ' result' : ' results')
      : 'No matches. Try a shorter phrase or a different topic.';
    list.append(count);

    matches.forEach(function (match) {
      var entry = store[match.ref];
      var article = document.createElement('article');
      article.className = 'archive__item';
      var heading = document.createElement('h2');
      heading.className = 'archive__item-title';
      var link = document.createElement('a');
      link.href = entry.url;
      link.textContent = entry.title;
      heading.append(link);
      var summary = document.createElement('p');
      summary.className = 'archive__item-excerpt';
      summary.textContent = entry.summary || entry.excerpt.trim().replace(/\s+/g, ' ').replace(/^(.{1,165})\s.+$/, '$1…');
      article.append(heading, summary);
      list.append(article);
    });
    results.append(list);
  });
});
