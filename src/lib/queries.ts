import { queryOptions } from "@tanstack/react-query";
import { getAdminOverview, getBusinessOverview, getMe, listMessages } from "./kaliza.functions";

export const meQuery = queryOptions({ queryKey: ["me"], queryFn: () => getMe() });
export const overviewQuery = (businessId: string) =>
  queryOptions({ queryKey: ["overview", businessId], queryFn: () => getBusinessOverview({ data: { businessId } }) });
export const messagesQuery = (businessId: string) =>
  queryOptions({ queryKey: ["messages", businessId], queryFn: () => listMessages({ data: { businessId } }) });
export const adminQuery = queryOptions({ queryKey: ["admin"], queryFn: () => getAdminOverview() });

import { getCreatorHub, getOperations, listCampaigns } from "./campaigns.functions";
import { listDeposits } from "./payments.functions";

export const campaignsQuery = (businessId: string) =>
  queryOptions({ queryKey: ["campaigns", businessId], queryFn: () => listCampaigns({ data: { businessId } }) });
export const depositsQuery = (businessId: string) =>
  queryOptions({ queryKey: ["deposits", businessId], queryFn: () => listDeposits({ data: { businessId } }) });
export const creatorHubQuery = queryOptions({ queryKey: ["creatorHub"], queryFn: () => getCreatorHub() });
export const operationsQuery = queryOptions({ queryKey: ["operations"], queryFn: () => getOperations() });
