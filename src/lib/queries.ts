import { queryOptions } from "@tanstack/react-query";
import { getAdminOverview, getBusinessOverview, getMe, listMessages } from "./kaliza.functions";

export const meQuery = queryOptions({ queryKey: ["me"], queryFn: () => getMe() });
export const overviewQuery = (businessId: string) =>
  queryOptions({ queryKey: ["overview", businessId], queryFn: () => getBusinessOverview({ data: { businessId } }) });
export const messagesQuery = (businessId: string) =>
  queryOptions({ queryKey: ["messages", businessId], queryFn: () => listMessages({ data: { businessId } }) });
export const adminQuery = queryOptions({ queryKey: ["admin"], queryFn: () => getAdminOverview() });
