import { useState } from 'react';
import {
  CreditCardIcon,
  GlobeIcon,
  MobileAccountSecurity,
  MobileCreateStoreWizard,
  MobileDarkStudio,
  MobileEmptyState,
  MobileFloatingDock,
  MobileFrame,
  MobileLargeHeader,
  MobileOrderDetailSheet,
  MobileOrderRow,
  MobileProductQuickEditSheet,
  MobileProductStage,
  MobileProfileHub,
  MobileProgressiveAuth,
  MobileQuickIconStrip,
  MobileRevenueHeroCard,
  MobileShell,
  MobileSwipeRow,
  MobileUnderlineTabs,
  PackageIcon,
  SegmentedControl,
  SparklesIcon,
  StoreIcon,
  UserIcon,
  type MobileOrderItem,
  type NexoraSkin,
  useToast,
} from '../../../src';
import { CodeBlock } from './CodeBlock';

const MOBILE_ORDERS: MobileOrderItem[] = [
  {
    id: '#DEMO-1024',
    sku: 'TECH RUNNER 42码',
    buyer: '赵先生',
    phone: '138****6688',
    address: '上海市浦东新区张江高科创新园 1201',
    amount: '¥ 699',
    statusLabel: '待发货',
    statusTone: 'accent',
  },
  {
    id: '#DEMO-1025',
    sku: '机能冲锋衣 L',
    buyer: '林女士',
    phone: '139****2210',
    address: '杭州市余杭区未来科技城 EFC 中心',
    amount: '¥ 1,299',
    statusLabel: '已签收',
    statusTone: 'success',
  },
];

export function MobileShowcase({ skin }: { skin: NexoraSkin }) {
  const { push } = useToast();
  const [group, setGroup] = useState<'identity' | 'commerce' | 'editorial'>('identity');
  const [orderTab, setOrderTab] = useState('pending');
  const [activeOrder, setActiveOrder] = useState<MobileOrderItem | null>(null);
  const [skuEditOpen, setSkuEditOpen] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 800 }}>
            Native-Grade Editorial Mobile Suite（纯白大留白 × #09080E OLED Studio）
          </h2>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--nx-muted)' }}>
            全套手机真机交互可直接点击体验：渐进式登录、多店切换 Sheet、60px 极细分割线、商品快改与 OLED AI Studio
          </p>
        </div>
        <SegmentedControl
          value={group}
          onChange={(v) => setGroup(v as 'identity' | 'commerce' | 'editorial')}
          options={[
            { value: 'identity', label: '登录 · 我的 · 账号安全' },
            { value: 'commerce', label: '多店总览 · 订单 · 开店向导' },
            { value: 'editorial', label: 'Image-5 PDP · OLED Studio' },
          ]}
        />
      </div>

      <div
        style={{
          borderRadius: 22,
          background: 'radial-gradient(circle at 50% 0%, #f1eef7 0%, #e7e4ee 55%, #dedae8 100%)',
          padding: '28px 20px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 24,
        }}
      >
        {group === 'identity' ? (
          <>
            <MobileFrame skin={skin}>
              <MobileProgressiveAuth
                onAuthenticated={({ account }) => push(`移动端验证通过：${account}`)}
              />
            </MobileFrame>
            <MobileFrame skin={skin}>
              <MobileProfileHub onLogout={() => push('移动端已退出登录')} />
            </MobileFrame>
            <MobileFrame skin={skin}>
              <MobileAccountSecurity onSave={({ displayName }) => push(`已保存资料：${displayName}`)} />
            </MobileFrame>
          </>
        ) : null}

        {group === 'commerce' ? (
          <>
            <MobileFrame skin={skin}>
              <MobileShell
                dock={
                  <MobileFloatingDock
                    activeId="store"
                    onSelect={(id) => push(`切换移动底栏：${id}`)}
                    items={[
                      { id: 'store', label: '店铺', icon: <StoreIcon size={18} /> },
                      { id: 'orders', label: '订单', icon: <PackageIcon size={18} /> },
                      { id: 'studio', label: 'Studio', icon: <SparklesIcon size={18} /> },
                      { id: 'profile', label: '我的', icon: <UserIcon size={18} /> },
                    ]}
                  />
                }
                overlays={
                  <MobileProductQuickEditSheet
                    open={skuEditOpen}
                    onClose={() => setSkuEditOpen(false)}
                    productName="TECH RUNNER"
                    onSave={({ price, stock }) => push(`已同步售价 ¥${price} · 库存 ${stock}`)}
                  />
                }
              >
                <MobileLargeHeader eyebrow="AURORA 旗舰店" title="店铺总览" />
                <MobileRevenueHeroCard
                  amount="¥ 48,260"
                  trend="↑ 18.4%"
                  metrics={[
                    { label: '待发货', value: 6 },
                    { label: '访客', value: '1,420' },
                    { label: '转化', value: '4.8%' },
                  ]}
                />
                <MobileQuickIconStrip
                  items={[
                    { id: 'sku', label: '改价', icon: <PackageIcon size={19} />, onClick: () => setSkuEditOpen(true) },
                    { id: 'crm', label: '客户', icon: <UserIcon size={19} />, onClick: () => push('进入客户列表') },
                    { id: 'pay', label: '收款', icon: <CreditCardIcon size={19} />, onClick: () => push('进入收款对账') },
                    { id: 'site', label: '站点', icon: <GlobeIcon size={19} />, onClick: () => push('进入独立站发布') },
                  ]}
                />
                <MobileEmptyState
                  title="点击上方「改价」打开快改 Sheet"
                  description="优雅的 L2 柔紫单焦点容器规范"
                />
              </MobileShell>
            </MobileFrame>

            <MobileFrame skin={skin}>
              <MobileShell
                overlays={
                  <MobileOrderDetailSheet
                    order={activeOrder}
                    onClose={() => setActiveOrder(null)}
                    onConfirmShip={(o) => push(`${o.id} 已呼叫顺丰生成电子面单`)}
                  />
                }
              >
                <MobileLargeHeader title="订单" subtitle="点击行打开详情 Sheet，或点击左滑行" />
                <MobileUnderlineTabs
                  activeId={orderTab}
                  onChange={setOrderTab}
                  items={[
                    { id: 'pending', label: '待发货 (6)' },
                    { id: 'transit', label: '运输中' },
                    { id: 'done', label: '已完成' },
                  ]}
                />
                <MobileSwipeRow
                  defaultSwiped
                  actions={[
                    { id: 'ship', label: '发货', onClick: () => push('左滑快捷发货') },
                    { id: 'note', label: '备注', onClick: () => push('添加内部备注') },
                  ]}
                >
                  <MobileOrderRow order={MOBILE_ORDERS[0]} onSelect={setActiveOrder} />
                </MobileSwipeRow>
                <MobileOrderRow order={MOBILE_ORDERS[1]} onSelect={setActiveOrder} />
              </MobileShell>
            </MobileFrame>

            <MobileFrame skin={skin}>
              <MobileCreateStoreWizard onComplete={({ storeName, currency }) => push(`已创建 ${storeName} (${currency})`)} />
            </MobileFrame>
          </>
        ) : null}

        {group === 'editorial' ? (
          <>
            <MobileFrame skin={skin}>
              <MobileProductStage onAddToBag={({ size, locale }) => push(`已加入购物袋 (${locale} · ${size})`)} />
            </MobileFrame>
            <MobileFrame skin={skin}>
              <MobileDarkStudio onGenerate={({ fx }) => push(`OLED Studio 已启动 ${fx} 渲染`)} />
            </MobileFrame>
          </>
        ) : null}
      </div>

      <CodeBlock
        title="Editorial Mobile Quick Start (TSX)"
        code={`import { MobileFrame, MobileProfileHub, MobileDarkStudio } from 'nexora-ui/mobile';
import 'nexora-ui/tokens.css';
import 'nexora-ui/styles.css';

<MobileFrame skin="plum">
  <MobileProfileHub name="陈主理人" subtitle="Owner · founder@example.com" />
</MobileFrame>`}
      />
    </div>
  );
}
