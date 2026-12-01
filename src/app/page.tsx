<section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
  <KpiCard
    label="Volume de Vendas"
    value={totalVolume}
    icon={DollarSign}
    color="blue"
    subtitle="Total bruto movimentado"
    tooltip="Soma de todas as vendas processadas (base de cálculo do Take Rate)"
  />
  <KpiCard
    label="Arrecadação Fundo Coletivo (2%)"
    value={totalCollectiveFund}
    icon={ShieldCheck}
    color="green"
    subtitle="2% de todas as vendas → cofre W_GENERAL_FUND"
    tooltip="Total arrecadado de 2%. O saldo do cofre inclui também patrocínios institucionais."
  />
  <KpiCard
    label="Arrecadação Receita Tokto (13%)"
    value={totalPlatformRevenue}
    icon={TrendingUp}
    color="purple"
    subtitle="13% de todas as vendas → cofre W_TOKTO_REVENUE"
    tooltip="Total arrecadado de 13%. Não é lucro líquido — há reservas operacionais."
  />
  <KpiCard
    label="Saldo Total em Cofres"
    value={totalWalletBalance}
    icon={Wallet}
    color="orange"
    subtitle={`${wallets.length} carteiras ativas (contábil)`}
    tooltip="Soma dos saldos contábeis de todos os cofres (inclui aportes, patrocínios e subsídios)."
  />
</section>
