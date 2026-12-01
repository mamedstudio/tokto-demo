import { Coupon } from "@/engine/couponEngine";
import { brl } from "@/lib/money";
import { establishments } from "@/data/seed";
import { Ticket, CheckCircle } from "lucide-react";

interface CouponDisplayProps {
  coupon: Coupon;
}

export function CouponDisplay({ coupon }: CouponDisplayProps) {
  const targetName = establishments.find((e) => e.id === coupon.targetEstablishment)?.name || coupon.targetEstablishment;
  const originName = establishments.find((e) => e.id === coupon.originEstablishment)?.name || coupon.originEstablishment;

  const discountText = coupon.discountType === "PERCENTUAL"
    ? `${coupon.discountValue * 100}% OFF`
    : `${brl(coupon.discountValue)} OFF`;

  return (
    <div className="mt-4 rounded-lg border-2 border-dashed border-purple-300 bg-purple-50 p-4">
      <div className="flex items-start gap-3">
        <div className="rounded-full bg-purple-600 p-2">
          <Ticket className="h-5 w-5 text-white" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-bold text-purple-900 flex items-center gap-2">
            <CheckCircle className="h-4 w-4" /> Cupom Cruzado Emitido!
          </p>
          <p className="mt-1 text-xs text-purple-700">
            Você comprou em <strong>{originName}</strong> e ganhou desconto em <strong>{targetName}</strong>
          </p>

          <div className="mt-3 rounded-lg bg-white p-3 border border-purple-200">
            <p className="text-2xl font-bold text-purple-600">{discountText}</p>
            <p className="text-xs text-gray-600 mt-1">
              Pedido mínimo: {brl(coupon.minCart)} • Válido até {new Date(coupon.validUntil).toLocaleDateString("pt-BR")}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Código: {coupon.id} • Financiado por: {coupon.fundingWalletId}
            </p>
          </div>

          <p className="mt-2 text-xs text-purple-600">
            💡 Este cupom foi financiado pelo Fundo Coletivo (2% da sua compra)
          </p>
        </div>
      </div>
    </div>
  );
}
