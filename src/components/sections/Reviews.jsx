import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef, useState } from 'react'
import { content } from '../../data/content.js'

function Reviews({ reviews }) {
  const trackRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)

  function scrollToReview(index) {
    const review = trackRef.current?.children[index]
    review?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' })
  }

  function handleScroll() {
    const track = trackRef.current
    const firstSlide = track?.children[0]
    if (!track || !firstSlide) return

    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0
    const stride = firstSlide.getBoundingClientRect().width + gap
    setActiveIndex(Math.min(reviews.length - 1, Math.max(0, Math.round(track.scrollLeft / stride))))
  }

  if (!reviews.length) return null

  return (
    <section className="reviews-section" id="reviews">
      <div className="section-container">
        <div className="section-heading section-heading--center">
          <span className="section-eyebrow">{content.reviews.eyebrow}</span>
          <h2 className="section-title">{content.sectionHeadings.reviews}</h2>
        </div>
        <div className="reviews-carousel">
          <button
            type="button"
            className="review-arrow review-arrow--previous"
            aria-label={content.reviews.previous}
            onClick={() => scrollToReview(Math.max(0, activeIndex - 1))}
            disabled={activeIndex === 0}
          >
            <ChevronLeft aria-hidden="true" size={21} />
          </button>
          <div className="reviews-track" ref={trackRef} onScroll={handleScroll} aria-live="polite">
            {reviews.map((review, index) => (
              <article
                className="review-slide"
                key={review.id}
                aria-label={`${content.reviews.placeholderLabel} ${index + 1}`}
              >
                <div className="chat-card">
                  <div className="chat-card__header">
                    <span className="chat-card__avatar" aria-hidden="true">M</span>
                    <span>WhatsApp</span>
                    {review.isPlaceholder && <span className="chat-card__placeholder">{content.reviews.placeholderBadge}</span>}
                  </div>
                  <div className="chat-bubble chat-bubble--received">
                    <p>{review.message}</p>
                    <time>{review.receivedAt}</time>
                  </div>
                  {review.reply && (
                    <div className="chat-bubble chat-bubble--sent">
                      <p>{review.reply}</p>
                      <time>{review.replyAt}</time>
                    </div>
                  )}
                  <span className="chat-card__endmark" aria-hidden="true">● ● ●</span>
                </div>
              </article>
            ))}
          </div>
          <button
            type="button"
            className="review-arrow review-arrow--next"
            aria-label={content.reviews.next}
            onClick={() => scrollToReview(Math.min(reviews.length - 1, activeIndex + 1))}
            disabled={activeIndex === reviews.length - 1}
          >
            <ChevronRight aria-hidden="true" size={21} />
          </button>
        </div>
        <div className="review-dots" aria-label={content.reviews.carouselLabel}>
          {reviews.map((review, index) => (
            <button
              type="button"
              key={review.id}
              className={`review-dot${index === activeIndex ? ' is-active' : ''}`}
              onClick={() => scrollToReview(index)}
              aria-label={`${content.reviews.goTo} ${index + 1}`}
              aria-current={index === activeIndex ? 'true' : undefined}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default Reviews
