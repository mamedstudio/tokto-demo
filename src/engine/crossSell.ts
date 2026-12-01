import { Campaign } from "@/lib/types";

/**
 * Identifica a campanha cruzada elegível para o estabelecimento de origem.
 * Retorna a primeira campanha ativa onde originId = estabelecimento da venda.
 */
export function findCrossSellCampaign(
  originEstablishmentId: string,
  campaigns: Campaign[]
): Campaign | null {
  return campaigns.find(
    (c) => c.originId === originEstablishmentId && c.status === "ACTIVE"
  ) || null;
}

/**
 * Retorna o nome legível do estabelecimento alvo (para exibição no cupom).
 */
export function getTargetEstablishmentName(
  targetId: string,
  establishments: { id: string; name: string }[]
): string {
  const est = establishments.find((e) => e.id === targetId);
  return est ? est.name : targetId;
}
