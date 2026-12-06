import { useEffect } from "react";

import { useBranding } from "../modules/settings";

export default function useBrandedDocumentTitle(title: string | undefined) {
  const { headerTitleShort, headerTitle } = useBranding();
  const brand = headerTitleShort || headerTitle;
  useEffect(() => {
    document.title = title ? `${title} - ${brand}` : brand;
  }, [title, brand]);
}
