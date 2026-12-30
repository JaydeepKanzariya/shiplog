import { APP_URL } from "./constants";

/** The script tag a customer pastes. Server code only, because `APP_URL` is. */
export function embedCode(slug: string) {
  return `<script
  src="${APP_URL}/widget.js"
  data-product="${slug}"
  defer
></script>`;
}
