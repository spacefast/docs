import { defineComponents } from "blume";

import Breadcrumbs from "./components/Breadcrumbs.astro";
import Header from "./components/Header.astro";
import InterfaceExamples from "./components/InterfaceExamples.astro";
import Logo from "./components/Logo.astro";
import Pagination from "./components/Pagination.astro";
import Sidebar from "./components/Sidebar.astro";
import PricingTable from "./components/PricingTable.astro";
import SpacefastStage from "./components/SpacefastStage.astro";
import StatusBadge from "./components/StatusBadge.astro";

export default defineComponents({
  layout: { Breadcrumbs, Header, Logo, Pagination, Sidebar },
  mdx: { InterfaceExamples, PricingTable, SpacefastStage, StatusBadge },
});
