import { data, redirect } from "react-router";
import type { Route } from "./+types/s.$code";
import { resolveLink } from "~/lib/links.server";

/**
 * The public short link: /s/:code.
 * Looks the code up, records the click (atomically, inside the use case) and redirects.
 *
 * 302 (temporary) on purpose: browsers cache 301s forever, so repeat visits would never
 * reach the server again and the click statistics would be wrong.
 */
export async function loader({ params }: Route.LoaderArgs) {
  const destination = await resolveLink(params.code);

  if (!destination) {
    throw data(
      { message: "That short link doesn't exist or may have been removed." },
      { status: 404 },
    );
  }

  return redirect(destination, {
    status: 302,
    headers: { "Cache-Control": "no-store" },
  });
}
