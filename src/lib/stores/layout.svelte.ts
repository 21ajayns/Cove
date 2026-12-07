/** Phones and narrow windows. Keep in step with the `max-width: 760px` rules in the components. */
const COMPACT_QUERY = '(max-width: 760px)';

class Layout {
  /** True on a phone or a narrow window: banner, bottom bar, bottom sheets. */
  compact = $state(false);

  constructor() {
    const query = matchMedia(COMPACT_QUERY);
    this.compact = query.matches;
    query.addEventListener('change', (event) => (this.compact = event.matches));
  }
}

export const layout = new Layout();
