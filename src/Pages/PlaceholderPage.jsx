import { useTranslation } from "react-i18next";
import PageHeader from "../components/layout/PageHeader.jsx";

export default function PlaceholderPage({ titleKey }) {
  const { t } = useTranslation();
  return <PageHeader title={t(titleKey)} />;
}
