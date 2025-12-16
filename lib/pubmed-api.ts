import type { PubMedPaper, PubMedAuthor } from "./types"

const PUBMED_BASE_URL = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils"

// Search queries designed to find DILI, hepatotoxicity, and 3D liver model research
const SEARCH_QUERIES = [
  '("Drug-Induced Liver Injury"[Title/Abstract] OR "DILI"[Title/Abstract]) AND ("2023/01/01"[Date - Publication] : "2025/12/31"[Date - Publication])',
  '("Hepatotoxicity"[Title/Abstract] AND ("3D culture"[Title/Abstract] OR "organoid"[Title/Abstract] OR "spheroid"[Title/Abstract])) AND ("2023/01/01"[Date - Publication] : "2025/12/31"[Date - Publication])',
  '("liver spheroid"[Title/Abstract] OR "hepatic spheroid"[Title/Abstract]) AND ("2023/01/01"[Date - Publication] : "2025/12/31"[Date - Publication])',
  '("organ-on-chip"[Title/Abstract] OR "microphysiological system"[Title/Abstract]) AND "liver"[Title/Abstract] AND ("2023/01/01"[Date - Publication] : "2025/12/31"[Date - Publication])',
  '"in vitro toxicology"[Title/Abstract] AND ("predictive"[Title/Abstract] OR "high-throughput"[Title/Abstract]) AND ("2023/01/01"[Date - Publication] : "2025/12/31"[Date - Publication])',
]

export async function searchPubMed(query: string, maxResults = 50): Promise<string[]> {
  try {
    const searchUrl = `${PUBMED_BASE_URL}/esearch.fcgi?db=pubmed&term=${encodeURIComponent(query)}&retmax=${maxResults}&retmode=json`

    const response = await fetch(searchUrl)
    const data = await response.json()

    return data.esearchresult?.idlist || []
  } catch (error) {
    console.error("[v0] PubMed search error:", error)
    return []
  }
}

export async function fetchPubMedDetails(pmids: string[]): Promise<PubMedPaper[]> {
  if (pmids.length === 0) return []

  try {
    const fetchUrl = `${PUBMED_BASE_URL}/efetch.fcgi?db=pubmed&id=${pmids.join(",")}&retmode=xml`

    const response = await fetch(fetchUrl)
    const xmlText = await response.text()

    return parsePubMedXML(xmlText)
  } catch (error) {
    console.error("[v0] PubMed fetch error:", error)
    return []
  }
}

function parsePubMedXML(xml: string): PubMedPaper[] {
  const papers: PubMedPaper[] = []

  // Simple XML parsing - in production you'd use a proper XML parser
  const articleMatches = xml.matchAll(/<PubmedArticle>([\s\S]*?)<\/PubmedArticle>/g)

  for (const match of articleMatches) {
    const articleXml = match[1]

    // Extract PMID
    const pmidMatch = articleXml.match(/<PMID[^>]*>(\d+)<\/PMID>/)
    const pmid = pmidMatch ? pmidMatch[1] : ""

    // Extract title
    const titleMatch = articleXml.match(/<ArticleTitle>(.*?)<\/ArticleTitle>/)
    const title = titleMatch ? titleMatch[1].replace(/<[^>]*>/g, "") : ""

    // Extract abstract
    const abstractMatch = articleXml.match(/<AbstractText[^>]*>(.*?)<\/AbstractText>/)
    const abstract = abstractMatch ? abstractMatch[1].replace(/<[^>]*>/g, "") : ""

    // Extract publication date
    const yearMatch = articleXml.match(/<PubDate>[\s\S]*?<Year>(\d{4})<\/Year>/)
    const monthMatch = articleXml.match(/<PubDate>[\s\S]*?<Month>(\w+|\d+)<\/Month>/)
    const year = yearMatch ? yearMatch[1] : "2024"
    const month = monthMatch ? monthMatch[1] : "01"
    const publication_date = `${year}-${month.padStart(2, "0")}-01`

    // Extract authors
    const authors: PubMedAuthor[] = []
    const authorMatches = articleXml.matchAll(/<Author[^>]*>([\s\S]*?)<\/Author>/g)

    let authorIndex = 0
    for (const authorMatch of authorMatches) {
      const authorXml = authorMatch[1]

      const lastNameMatch = authorXml.match(/<LastName>(.*?)<\/LastName>/)
      const foreNameMatch = authorXml.match(/<ForeName>(.*?)<\/ForeName>/)

      if (lastNameMatch) {
        const lastName = lastNameMatch[1]
        const foreName = foreNameMatch ? foreNameMatch[1] : ""
        const name = `${foreName} ${lastName}`.trim()

        // Extract affiliation
        const affiliationMatch = authorXml.match(/<Affiliation>(.*?)<\/Affiliation>/)
        const affiliation = affiliationMatch ? affiliationMatch[1] : ""

        authors.push({
          name,
          affiliation,
          is_corresponding: authorXml.includes("EqualContrib") || authorIndex === 0,
          is_first: authorIndex === 0,
        })

        authorIndex++
      }
    }

    if (pmid && title && authors.length > 0) {
      papers.push({
        pmid,
        title,
        abstract,
        publication_date,
        authors,
      })
    }
  }

  return papers
}

export async function collectLeadsFromPubMed(queriesCount = 3): Promise<PubMedPaper[]> {
  const allPmids = new Set<string>()

  // Run multiple search queries
  for (let i = 0; i < Math.min(queriesCount, SEARCH_QUERIES.length); i++) {
    const pmids = await searchPubMed(SEARCH_QUERIES[i], 40)
    pmids.forEach((id) => allPmids.add(id))
  }

  // Fetch details for all unique PMIDs
  const pmidArray = Array.from(allPmids)
  const papers = await fetchPubMedDetails(pmidArray)

  return papers
}
