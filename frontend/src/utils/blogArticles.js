export function filterBlogArticles(articles, searchTerm = '', category = '') {
  const normalizedTerm = searchTerm.trim().toLocaleLowerCase('es')

  return articles.filter((article) => {
    const matchesCategory = !category || article.categoria === category
    const matchesSearch = !normalizedTerm || [
      article.titulo,
      article.contenido,
      article.categoria,
    ].some((value) => value?.toLocaleLowerCase('es').includes(normalizedTerm))

    return matchesCategory && matchesSearch
  })
}
