import React, { useMemo } from 'react'
import { marked } from 'marked'
import { DOMAIN_COLORS, DEFAULT_DOMAIN_COLOR } from '../common/utils/constants.js'

/**
 * Detect cross-domain connection markers in markdown content.
 * Lines wrapped in <!-- cross -->...<!-- /cross --> or paragraphs
 * starting with [cross-domain] are treated as cross-domain highlights.
 */
function processContent(raw) {
  if (!raw) return ''

  // Replace <!-- cross -->...<!-- /cross --> blocks
  let processed = raw.replace(
    /<!--\s*cross\s*-->([\s\S]*?)<!--\s*\/cross\s*-->/g,
    (_match, inner) => {
      return `<div class="cross-domain-highlight">
        <div class="cross-domain-icon">\u{1F517} 跨域连接点</div>
        ${inner.trim()}
      </div>`
    }
  )

  // Replace [cross-domain]...[/cross-domain] blocks
  processed = processed.replace(
    /\[cross-domain\]([\s\S]*?)\[\/cross-domain\]/g,
    (_match, inner) => {
      return `<div class="cross-domain-highlight">
        <div class="cross-domain-icon">\u{1F517} 跨域连接点</div>
        ${inner.trim()}
      </div>`
    }
  )

  // Replace [data-card title="..." value="..."]desc[/data-card]
  processed = processed.replace(
    /\[data-card\s+title="([^"]*)"\s+value="([^"]*)"\]([\s\S]*?)\[\/data-card\]/g,
    (_match, title, value, desc) => {
      return `<div class="detail-data-card">
        <div class="detail-data-card__label">${title}</div>
        <div class="detail-data-card__value">${value}</div>
        <div class="detail-data-card__desc">${desc.trim()}</div>
      </div>`
    }
  )

  return processed
}

/**
 * ContentRenderer renders markdown content with custom dark-theme styling,
 * cross-domain highlights, embedded data cards, and a closing insight quote.
 *
 * @param {object} props
 * @param {string} props.content      - Raw markdown string
 * @param {string} props.insightQuote - One-line cross-domain insight quote
 * @param {string[]} [props.sourceDomains=[]] - Source domain names for decorative color
 */
export default function ContentRenderer({ content, insightQuote, sourceDomains = [] }) {
  const html = useMemo(() => {
    if (!content) return ''

    const preprocessed = processContent(content)

    marked.setOptions({
      gfm: true,
      breaks: true,
    })

    return marked.parse(preprocessed)
  }, [content])

  // Compute accent color for the insight quote border
  const accentColor = useMemo(() => {
    const domainA = sourceDomains[0]
    const colors = domainA ? DOMAIN_COLORS[domainA] || DEFAULT_DOMAIN_COLOR : DEFAULT_DOMAIN_COLOR
    return colors.from
  }, [sourceDomains])

  return (
    <div className="detail-content-wrapper">
      {/* Markdown content */}
      <div
        className="detail-markdown detail-section-fadein"
        style={{ animationDelay: '0.3s' }}
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {/* One-line insight quote */}
      {insightQuote && (
        <div
          className="detail-insight-quote detail-section-fadein"
          style={{
            animationDelay: '0.5s',
            borderColor: `${accentColor}22`,
            background: `linear-gradient(135deg, ${accentColor}0F, ${accentColor}08)`,
          }}
        >
          <p className="detail-insight-quote__text">{insightQuote}</p>
          <span className="detail-insight-quote__label">Cross-Domain Insight</span>
        </div>
      )}
    </div>
  )
}
