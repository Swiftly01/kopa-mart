import apiClient from "@/lib/utils/apiClient";
import { apiBaseUrl } from "@/lib/utils/config";

const url = `${apiBaseUrl}/api/v1/admin/campaigns`;

export type CampaignDto = {
  title: string;
  message: string;
  imageUrl?: string;
  linkUrl?: string;
  channels: ("email" | "push")[];
  userIds?: string[];
  roleFilter?: string;
  testOnly?: boolean;
};

export type Recipients = {
  users: { id: string; name: string; email: string; role: string; sent: boolean }[];
  total: number;
  pageSize: number;
  sentCount: number;
  emailsLeft: number;
};

export const adminCampaignService = {
  async recipients(params: { title?: string; role?: string; search?: string; channel: string; page: number }): Promise<Recipients> {
    const { data } = await apiClient.get(`${url}/recipients`, { params });
    return data;
  },
  // Upload first, then send the returned URL
  async uploadImage(file: File): Promise<string> {
    const body = new FormData();
    body.append("image", file);
    const { data } = await apiClient.post(`${url}/image`, body, { headers: { "Content-Type": "multipart/form-data" } });
    return data.imageUrl;
  },
  async send(dto: CampaignDto): Promise<{ totalQueued: number }> {
    const { data } = await apiClient.post(url, dto);
    return data;
  },
};
