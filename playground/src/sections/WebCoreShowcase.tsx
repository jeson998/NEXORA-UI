import { useState } from 'react';
import {
  Accordion,
  Alert,
  Badge,
  Breadcrumb,
  Button,
  Card,
  Cascader,
  Checkbox,
  ChoiceChips,
  CopyValueBox,
  DataTable,
  DateRangePicker,
  DropdownMenu,
  EmptyState,
  ErrorState,
  Input,
  KpiCard,
  KvDetailCard,
  Modal,
  MultiSelect,
  NumberStepper,
  Pagination,
  PriorityTaskCard,
  RadioCard,
  RadioGroup,
  ReadonlyNotice,
  RefundCalculatorModal,
  SearchInput,
  SegmentedControl,
  Select,
  ShortId,
  Skeleton,
  SlideOverDrawer,
  Slider,
  SparklesIcon,
  SplitButton,
  StatusDotBadge,
  Stepper,
  Switch,
  Tabs,
  Textarea,
  Timeline,
  Tooltip,
  useToast,
} from '../../../src';
import { CodeBlock } from './CodeBlock';

interface DemoOrder {
  id: string;
  sku: string;
  buyer: string;
  phone: string;
  amount: number;
  status: string;
  tone: 'accent' | 'success' | 'warning';
  address: string;
}

const DEMO_ORDERS: DemoOrder[] = [
  {
    id: 'DEMO-1024',
    sku: 'TECH RUNNER · 银黑 / 42',
    buyer: '赵先生',
    phone: '138****6688',
    amount: 699,
    status: '待发货',
    tone: 'accent',
    address: '上海市浦东新区张江高科创新园 1201',
  },
  {
    id: 'DEMO-1025',
    sku: '机能冲锋衣 · 曜黑 / L',
    buyer: '林女士',
    phone: '139****2210',
    amount: 1299,
    status: '已签收',
    tone: 'success',
    address: '杭州市余杭区未来科技城 EFC 中心',
  },
  {
    id: 'DEMO-1026',
    sku: '都市运动鞋 · 银黑 / 43',
    buyer: '王先生',
    phone: '136****8841',
    amount: 699,
    status: '争议待审',
    tone: 'warning',
    address: '深圳市南山区高新科技园南区 8 号',
  },
];

export function PopupsAndButtonsSection() {
  const { push } = useToast();
  const [carrier, setCarrier] = useState('sf');
  const [markets, setMarkets] = useState<string[]>(['us', 'jp']);
  const [loadingBtn, setLoadingBtn] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <Card
        title="按钮矩阵与分裂按钮（Buttons & SplitButton）"
        extra={<Badge tone="accent" pill>Spacious Scale</Badge>}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 14 }}>
          <Button size="lg" variant="primary" onClick={() => push('50px 主行动触发')}>
            50px 主行动按钮
          </Button>
          <Button variant="soft" onClick={() => push('柔紫次级触发')}>
            42px 柔紫次级
          </Button>
          <Button variant="outline">线框按钮</Button>
          <Button variant="ghost">幽灵按钮</Button>
          <Button variant="danger">危险操作</Button>
          <Button
            variant="ai-round"
            leftIcon={<SparklesIcon size={15} />}
            loading={loadingBtn}
            onClick={() => {
              setLoadingBtn(true);
              setTimeout(() => {
                setLoadingBtn(false);
                push('AI 建议已生成');
              }, 900);
            }}
          >
            AI 胶囊动作
          </Button>
          <SplitButton
            label="发布到生产"
            onClick={() => push('已立即发布站点')}
            items={[
              { id: 'sched', label: '定时发布（今晚 20:00）', shortcut: '⌘T', onSelect: () => push('已创建定时发布任务') },
              { id: 'preview', label: '仅生成预览草稿链接', shortcut: '⌘P', onSelect: () => push('已生成预览链接') },
            ]}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <StatusDotBadge tone="success">付款已确认</StatusDotBadge>
          <StatusDotBadge tone="accent">待发货</StatusDotBadge>
          <StatusDotBadge tone="warning">地址异常</StatusDotBadge>
          <StatusDotBadge tone="info">清关中</StatusDotBadge>
          <StatusDotBadge tone="danger">退款争议</StatusDotBadge>
          <Badge tone="neutral" pill>无售后</Badge>
        </div>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
        <Card title="1. 精雕单选下拉（Select）" extra={<Badge tone="accent">0 原生 select</Badge>}>
          <Select
            label="选择发货承运商"
            value={carrier}
            onChange={(v, o) => {
              setCarrier(v);
              push(`承运商已切换：${o.label}`);
            }}
            options={[
              { value: 'sf', label: '顺丰速运 · 标快', subtitle: '次日达 · 支持电子面单', group: '国内直发承运商' },
              { value: 'jd', label: '京东物流 · 特快', subtitle: '高客单价保价服务', group: '国内直发承运商' },
              { value: 'dhl', label: 'DHL Express 全球', subtitle: '欧美/日本 DDP 自动报关', group: '跨境专线' },
            ]}
          />
        </Card>

        <Card title="2. 搜索多选标签下拉（MultiSelect）">
          <MultiSelect
            label="发布渠道与目标市场"
            value={markets}
            onChange={setMarkets}
            options={[
              { value: 'us', label: 'US / EN 官网', subtitle: '美元结算' },
              { value: 'jp', label: 'JP / JA 独立站', subtitle: '日元结算' },
              { value: 'fr', label: 'FR / FR 欧洲站', subtitle: '欧元结算' },
              { value: 'wx', label: '微信小程序商城', subtitle: '人民币结算' },
            ]}
          />
        </Card>

        <Card title="3. 日期区间选择器（DateRangePicker）">
          <DateRangePicker
            label="订单统计时间范围"
            onChange={(r) => push(`已选日期区间：${r.start} → ${r.end}`)}
          />
        </Card>

        <Card title="4. 级联选择器 & 操作菜单（Cascader / Menu）">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Cascader
              label="商品类目与区域"
              defaultValue={['footwear', 'running']}
              options={[
                {
                  value: 'footwear',
                  label: '鞋履系列',
                  children: [
                    { value: 'running', label: '机能跑鞋' },
                    { value: 'urban', label: '都市通勤' },
                  ],
                },
                {
                  value: 'apparel',
                  label: '机能服饰',
                  children: [
                    { value: 'shell', label: '三层冲锋衣' },
                    { value: 'fleece', label: '抓绒内胆' },
                  ],
                },
              ]}
              onChange={(_, labels) => push(`已选类目：${labels.join(' / ')}`)}
            />
            <div>
              <DropdownMenu
                trigger={<Button variant="outline">更多订单操作</Button>}
                items={[
                  { id: 'g1', group: '履约快捷动作' },
                  { id: 'print', label: '打印电子面单', shortcut: '⌘P', onSelect: () => push('已打印电子面单') },
                  { id: 'export', label: '导出对账明细', shortcut: '⌘E', onSelect: () => push('已导出 CSV') },
                  { id: 'd1', divider: true },
                  { id: 'cancel', label: '取消订单并退款', shortcut: '⌫', danger: true, onSelect: () => push('触发退款二次确认') },
                ]}
              />
            </div>
          </div>
        </Card>
      </div>

      <CodeBlock
        title="Web Popups Quick Start (TSX)"
        code={`import { Select, MultiSelect, DateRangePicker } from 'nexora-ui/web';

<Select
  label="选择发货承运商"
  defaultValue="sf"
  options={[
    { value: 'sf', label: '顺丰速运 · 标快', subtitle: '次日达', group: '国内直发' },
    { value: 'dhl', label: 'DHL Express', subtitle: '3-5 工作日', group: '跨境专线' },
  ]}
/>`}
      />
    </div>
  );
}

export function FormsAndNavigationSection() {
  const [tier, setTier] = useState('pro');
  const [page, setPage] = useState(2);
  const [step, setStep] = useState(1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <Card title="导航组件（Breadcrumb · Stepper · Tabs · Pagination）">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <Breadcrumb items={[{ label: '工作台' }, { label: '订单管理' }, { label: '#DEMO-1024' }]} />
          <Stepper
            current={step}
            steps={[
              { title: '选择商品', description: '确认规格与库存' },
              { title: '支付结算', description: '多币种直连' },
              { title: '出库履约', description: '顺丰电子面单' },
            ]}
          />
          <div style={{ display: 'flex', gap: 8 }}>
            <Button size="sm" variant="outline" onClick={() => setStep((s) => Math.max(0, s - 1))}>上一步</Button>
            <Button size="sm" variant="soft" onClick={() => setStep((s) => Math.min(2, s + 1))}>下一步</Button>
          </div>
          <Tabs
            items={[
              { id: 'all', label: '全部商品', badge: 24, content: <div>展示全部 24 件在售商品数据。</div> },
              { id: 'low', label: '低库存预警', badge: 3, content: <div>当前有 3 个 SKU 库存低于安全阈值。</div> },
              { id: 'draft', label: '草稿箱', content: <div>暂存尚未发布的季度新品。</div> },
            ]}
          />
          <Pagination page={page} totalPages={5} totalItems={96} onPageChange={setPage} />
        </div>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
        <Card title="输入框与表单控件">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <SearchInput placeholder="快速检索订单号或买家..." />
            <Input label="店铺域名" defaultValue="aurora.example.com" clearable hint="支持自定义主域与多语言子域" />
            <Input label="API 密钥密码" type="password" defaultValue="demo-secret-key" />
            <Textarea label="履约备注" showCount maxLength={120} defaultValue="请使用品牌礼盒包装并在 18:00 前揽收。" />
          </div>
        </Card>

        <Card title="选择、开关、步进器与滑块">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
              <Switch defaultChecked label="自动推送物流短信" />
              <Checkbox label="部分选中（Indeterminate）" indeterminate />
            </div>
            <SegmentedControl
              defaultValue="7d"
              options={[
                { value: '1d', label: '今日' },
                { value: '7d', label: '近 7 天' },
                { value: '30d', label: '近 30 天' },
              ]}
            />
            <ChoiceChips
              defaultValue={['cn', 'us']}
              options={[
                { value: 'cn', label: '中国大陆' },
                { value: 'us', label: '北美市场' },
                { value: 'eu', label: '欧洲市场' },
                { value: 'jp', label: '日本站' },
              ]}
            />
            <RadioGroup
              defaultValue="express"
              options={[
                { value: 'express', label: '顺丰标快' },
                { value: 'cold', label: '冷链专送' },
              ]}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <RadioCard
                checked={tier === 'growth'}
                title="Growth"
                description="适合单品牌起步"
                onSelect={() => setTier('growth')}
              />
              <RadioCard
                checked={tier === 'pro'}
                title="Pro 旗舰版"
                description="多店铺与 AI Studio"
                badge={<Badge tone="accent">推荐</Badge>}
                onSelect={() => setTier('pro')}
              />
            </div>
            <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
              <NumberStepper defaultValue={2} min={1} max={99} />
              <div style={{ flex: 1 }}>
                <Slider label="低库存触发阈值" defaultValue={15} min={1} max={50} unit=" 件" />
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export function DataAndOverlaysSection() {
  const { push } = useToast();
  const [activeOrder, setActiveOrder] = useState<DemoOrder | null>(null);
  const [refundOpen, setRefundOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 }}>
        <KpiCard label="今日成交额 (GMV)" value="¥ 48,260" delta="+18.4%" hint="较昨日同期增加 ¥ 7,490" />
        <KpiCard label="待履约订单" value="6 笔" delta="18:00 截单" deltaTone="neutral" hint="顺丰张江主仓直发" />
        <KpiCard label="店铺转化率" value="4.82%" delta="+0.4%" hint="访客 1,420 · 成交 68 单" />
      </div>

      <Card
        title="数据表格 × 点击「查看详情」弹出 720px 右侧详情抽屉"
        extra={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button size="sm" variant="outline" onClick={() => setModalOpen(true)}>
              原生 Modal
            </Button>
            <Button size="sm" variant="primary" onClick={() => setRefundOpen(true)}>
              退款计算工作流
            </Button>
          </div>
        }
      >
        <DataTable
          selectable
          data={DEMO_ORDERS}
          onRowDetail={(row) => setActiveOrder(row)}
          columns={[
            {
              key: 'id',
              header: '订单短 ID',
              sortable: true,
              sortAccessor: (r) => r.id,
              render: (r) => <ShortId value={`#${r.id}`} onCopy={(v) => push(`已复制 ${v}`)} />,
            },
            { key: 'sku', header: '商品规格', render: (r) => <strong>{r.sku}</strong> },
            { key: 'buyer', header: '买家', render: (r) => r.buyer },
            {
              key: 'amount',
              header: '金额',
              sortable: true,
              sortAccessor: (r) => r.amount,
              render: (r) => <strong className="nx-tabular">¥ {r.amount.toLocaleString()}</strong>,
            },
            {
              key: 'status',
              header: '状态',
              render: (r) => <StatusDotBadge tone={r.tone}>{r.status}</StatusDotBadge>,
            },
          ]}
        />
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
        <KvDetailCard
          title="键值详情与复制盒"
          extra={
            <Tooltip content="AES-256-GCM 传输加密已就绪">
              <Badge tone="success" pill>SSL 已签发</Badge>
            </Tooltip>
          }
          items={[
            { label: '当前站点', value: 'AURORA 官网旗舰店' },
            { label: '默认结算币种', value: 'CNY / USD / EUR' },
            { label: '主域解析', value: 'aurora.example.com' },
            { label: '安全版本', value: 'v2.4.1' },
          ]}
        />

        <Card title="反馈与只读提示">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <CopyValueBox label="CNAME" value="shop.aurora.example.com" onCopy={() => push('已复制 CNAME 记录')} />
            <Alert tone="accent" title="AI 履约建议">
              检测到 1 笔待核实收货地址订单，建议出库前自动发送短信确认。
            </Alert>
            <ReadonlyNotice message="当前处于审计只读视角，仅可查看明细无法修改状态。" />
          </div>
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        <Card title="折叠面板 & 骨架屏">
          <Accordion
            defaultOpenIds={['a1']}
            items={[
              { id: 'a1', title: 'L0 × L1 × L2 三层空间层级说明', content: 'L0 曜黑锚定顶部命令栏，L1 瓷白承接高密度数据表，L2 柔紫承载 AI 行动建议。' },
              { id: 'a2', title: '多品牌换肤机制', content: '通过 data-nx-skin 属性即可在 5 套预设皮肤间一键切换，无需修改业务组件代码。' },
            ]}
          />
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Skeleton width="60%" height={14} />
            <Skeleton width="100%" height={12} />
          </div>
        </Card>

        <EmptyState
          title="暂无退货与售后工单"
          description="所有订单均处于正常履约周期；若有买家发起退款将自动汇聚于此。"
          action={<Button size="sm" variant="soft" onClick={() => push('已刷新售后队列')}>刷新状态</Button>}
        />

        <ErrorState
          code={403}
          action={<Button size="sm" variant="outline" onClick={() => push('已发起权限申请')}>申请权限</Button>}
        />
      </div>

      {/* 720px SlideOverDrawer */}
      <SlideOverDrawer
        open={Boolean(activeOrder)}
        onClose={() => setActiveOrder(null)}
        eyebrow="ORDER DETAIL DRAWER · 720PX"
        title={activeOrder ? `#${activeOrder.id}` : ''}
        badges={
          activeOrder
            ? [
                { label: '付款已确认', tone: 'success' },
                { label: activeOrder.status, tone: activeOrder.tone },
                { label: '无售后申请', tone: 'neutral' },
              ]
            : undefined
        }
        stateAxes={[
          { label: '支付轴', value: '已支付 · 实时结算', tone: 'success' },
          { label: '履约轴', value: activeOrder?.status ?? '待处理', tone: 'accent' },
          { label: '售后轴', value: '无退款/争议' },
        ]}
        tabs={[
          {
            id: 'overview',
            label: '概览与商品',
            content: activeOrder ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <PriorityTaskCard
                  title="下一步建议：核对地址并出库"
                  description="今日 18:00 前揽收可达成次日达承诺"
                  action={
                    <Button
                      size="sm"
                      onClick={() => {
                        push(`#${activeOrder.id} 已呼叫顺丰揽收`);
                        setActiveOrder(null);
                      }}
                    >
                      立即发货
                    </Button>
                  }
                />
                <Card title="商品明细">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong>{activeOrder.sku}</strong>
                      <div style={{ fontSize: 12.5, color: 'var(--nx-muted)' }}>
                        {activeOrder.buyer} · {activeOrder.phone}
                      </div>
                    </div>
                    <strong className="nx-tabular" style={{ fontSize: 18 }}>
                      ¥ {activeOrder.amount}
                    </strong>
                  </div>
                </Card>
              </div>
            ) : null,
          },
          {
            id: 'logistics',
            label: '付款与物流',
            content: activeOrder ? (
              <KvDetailCard
                title="收货与支付信息"
                items={[
                  { label: '收货地址', value: activeOrder.address },
                  { label: '交易单号', value: '202612221421031284756' },
                ]}
              />
            ) : null,
          },
          {
            id: 'audit',
            label: '审计时间轴',
            content: (
              <Card title="流转记录">
                <Timeline
                  items={[
                    { id: 't1', time: '14:21:03', title: '支付回调确认成功', description: '系统验签通过，自动进入待发货队列', tone: 'accent' },
                    { id: 't2', time: '14:20:36', title: '买家提交订单', description: '来源：官网商城', tone: 'neutral' },
                  ]}
                />
              </Card>
            ),
          },
        ]}
        footerLeft={
          <Button
            variant="danger"
            onClick={() => {
              setActiveOrder(null);
              setRefundOpen(true);
            }}
          >
            发起退款工作流
          </Button>
        }
        footerRight={
          <>
            <Button variant="outline" onClick={() => setActiveOrder(null)}>
              关闭
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                push(`#${activeOrder?.id} 运单已生成`);
                setActiveOrder(null);
              }}
            >
              创建运单并确认发货
            </Button>
          </>
        }
      />

      <RefundCalculatorModal
        open={refundOpen}
        onClose={() => setRefundOpen(false)}
        items={[
          { id: 'sku', label: 'TECH RUNNER · 42 码', amount: 699, defaultChecked: true },
          { id: 'ship', label: '退回原单运费', amount: 18 },
        ]}
        onSubmit={(_, total) => push(`已发起原路退款 ¥ ${total}`)}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="原生顶层 Modal（closedby='any'）"
        subtitle="支持点击遮罩关闭、Esc 关闭与防背景滚动穿透"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>取消</Button>
            <Button variant="primary" onClick={() => setModalOpen(false)}>确认</Button>
          </>
        }
      >
        <p style={{ margin: 0, color: 'var(--nx-text-2)' }}>
          使用原生 <code>&lt;dialog&gt;</code> Top Layer 渲染，自带焦点管理与 Safari 轻触关闭回退。
        </p>
      </Modal>
    </div>
  );
}
