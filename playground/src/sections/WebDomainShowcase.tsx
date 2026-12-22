import { useMemo, useState } from 'react';
import {
  AuthSplitLayout,
  BillingPlanCard,
  Button,
  Card,
  DangerZoneCard,
  FileDropzone,
  GlobalUploadTray,
  KeyValueJsonEditor,
  OtpInput,
  PermissionMatrix,
  QrPayCard,
  ReviewRoundCard,
  SecurityScanCard,
  StickySaveBar,
  TranslationProgressMatrix,
  VersionHistoryList,
  WriteOnlySecretField,
  type PermissionModule,
  useToast,
} from '../../../src';
import { CodeBlock } from './CodeBlock';

const RBAC_CATALOG: PermissionModule[] = [
  {
    id: 'orders',
    name: '订单管理',
    resources: [
      {
        id: 'fulfillment',
        name: '订单履约',
        ops: [
          { key: 'orders.read', label: '查看订单' },
          { key: 'orders.ship', label: '确认发货', requires: 'orders.read' },
          { key: 'orders.export', label: '导出收货明细', requires: 'orders.read', risk: 'sensitive', riskLabel: '敏感' },
        ],
      },
      {
        id: 'refunds',
        name: '售后退款',
        ops: [
          { key: 'refunds.read', label: '查看售后单' },
          { key: 'refunds.approve', label: '审批原路退款', requires: 'refunds.read', risk: 'critical', riskLabel: '高危' },
        ],
      },
    ],
  },
  {
    id: 'products',
    name: '商品与站点',
    resources: [
      {
        id: 'catalog',
        name: '商品目录',
        ops: [
          { key: 'products.read', label: '查看商品' },
          { key: 'products.write', label: '编辑与上下架', requires: 'products.read' },
          { key: 'products.price', label: '批量改价', requires: 'products.read', risk: 'sensitive', riskLabel: '敏感' },
        ],
      },
      {
        id: 'site',
        name: '独立站发布',
        ops: [
          { key: 'site.preview', label: '预览草稿' },
          { key: 'site.publish', label: '发布到生产', requires: 'site.preview', risk: 'sensitive', riskLabel: '敏感' },
        ],
      },
    ],
  },
  {
    id: 'security',
    name: '收款与安全',
    resources: [
      {
        id: 'payments',
        name: '收款通道',
        ops: [
          { key: 'pay.read', label: '查看通道状态' },
          { key: 'pay.secret', label: '轮换加密密钥', requires: 'pay.read', risk: 'critical', riskLabel: '高危' },
          { key: 'team.owner_transfer', label: '移交店铺所有权', risk: 'critical', riskLabel: '高危' },
        ],
      },
    ],
  },
];

const INITIAL_GRANTS = [
  'orders.read',
  'orders.ship',
  'orders.export',
  'refunds.read',
  'products.read',
  'products.write',
  'site.preview',
  'pay.read',
];

export function RbacMatrixSection() {
  const { push } = useToast();
  const [savedGrants, setSavedGrants] = useState<string[]>(INITIAL_GRANTS);
  const [draftGrants, setDraftGrants] = useState<string[]>(INITIAL_GRANTS);

  const added = useMemo(
    () => draftGrants.filter((k) => !savedGrants.includes(k)),
    [draftGrants, savedGrants],
  );
  const removed = useMemo(
    () => savedGrants.filter((k) => !draftGrants.includes(k)),
    [draftGrants, savedGrants],
  );
  const isDirty = added.length > 0 || removed.length > 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <Card>
        <PermissionMatrix
          catalog={RBAC_CATALOG}
          value={draftGrants}
          onChange={setDraftGrants}
        />
      </Card>

      <StickySaveBar
        visible={isDirty}
        message={`检测到 ${added.length + removed.length} 项权限草稿差异`}
        added={added}
        removed={removed}
        onDiscard={() => {
          setDraftGrants(savedGrants);
          push('已放弃未保存的权限草稿');
        }}
        onSave={() => {
          setSavedGrants(draftGrants);
          push(`已原子保存 ${draftGrants.length} 项角色权限`);
        }}
      />

      <CodeBlock
        title="PermissionMatrix Usage (TSX)"
        code={`import { PermissionMatrix } from 'nexora-ui/web';

<PermissionMatrix
  catalog={RBAC_CATALOG}
  value={draftGrants}
  onChange={setDraftGrants}
/>`}
      />
    </div>
  );
}

export function AuthAndDomainSection() {
  const { push } = useToast();
  const [trayOpen, setTrayOpen] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <AuthSplitLayout
        onSubmit={(p) => push(`登录请求已提交（${p.mode} · ${p.account}）`)}
        onPasskey={() => push('拉起 Passkey 生物认证')}
        onSso={() => push('拉起企业 SSO 单点登录')}
        onSendSms={(acc) => push(`验证码已发送至 ${acc}`)}
      />

      <Card title="高危操作 6 位 MFA / OTP 自动跳格（OtpInput）">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <OtpInput defaultValue="482" onComplete={(code) => push(`OTP 已填满：${code}`)} />
          <Button onClick={() => push('Step-Up MFA 验证通过')}>验证并继续</Button>
        </div>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
        <KeyValueJsonEditor />
        <Card
          title="媒体上传与全局上传托盘"
          extra={
            <Button size="sm" variant="soft" onClick={() => setTrayOpen((v) => !v)}>
              {trayOpen ? '隐藏托盘' : '显示右下上传托盘'}
            </Button>
          }
        >
          <FileDropzone
            onFiles={(files) => {
              setTrayOpen(true);
              push(`已加入 ${files.length} 个文件到上传队列`);
            }}
          />
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
        <QrPayCard
          amount="¥ 12,990.00"
          onCopyUrl={() => push('已复制支付链接')}
          onRefresh={() => push('已手动刷新支付结果')}
        />
        <Card title="Write-Only 加密通道凭据（零明文回显）">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <WriteOnlySecretField label="Account 商户号" version={3} />
            <WriteOnlySecretField label="SecureCode 签名密钥" version={3} />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <Button size="sm" variant="outline" onClick={() => push('通道连通性测试通过（118ms）')}>
                测试连接
              </Button>
              <Button size="sm" variant="primary" onClick={() => push('通道凭据已加密密封保存')}>
                保存通道
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
        <BillingPlanCard
          name="Growth 成长版"
          badge="基础"
          price="¥ 399"
          description="支持 3 个独立站 · 5,000 SKU · 基础 AI 文案生成"
          actionLabel="切换方案"
          onAction={() => push('查看 Growth 方案对比')}
        />
        <BillingPlanCard
          name="NEXORA Pro 旗舰版"
          badge="当前方案"
          price="¥ 1,299"
          featured
          description="无限多语言站点 · 高级 RBAC 审计 · AI Studio 优先队列"
          quota={{ label: 'AI 视觉生成配额', used: 680, limit: 1000, unit: '次' }}
          actionLabel="管理配额与续费"
          onAction={() => push('打开续费与配额增购弹窗')}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
        <SecurityScanCard
          items={[
            { id: 's1', label: 'Manifest 权限声明核验', result: '通过', status: 'pass' },
            { id: 's2', label: '静态敏感密钥泄露扫描', result: '0 泄露', status: 'pass' },
            { id: 's3', label: 'Webhook 外链域白名单检查', result: '需补充说明', status: 'warn' },
          ]}
        />
        <ReviewRoundCard
          round={2}
          reason="请补充 orders.refund.approve 权限的最小必要场景说明并上传录屏证据。"
          onSubmitResponse={() => push('已提交第 2 轮整改说明至平台审核')}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
        <TranslationProgressMatrix
          locales={[
            { locale: 'en-US', label: 'US / EN 英文站', percent: 100 },
            { locale: 'fr-FR', label: 'FR / FR 法语站', percent: 85, note: '缺 2 条尺码说明' },
            { locale: 'ja-JP', label: 'JP / JA 日本站', percent: 60, note: 'AI 待审核' },
          ]}
        />
        <DangerZoneCard
          description="移交店铺所有权或停用生产环境将立即撤销现有 API 令牌，需输入店铺标识解锁。"
          actionLabel="发起所有权移交"
          confirmKeyword="AURORA"
          onConfirm={() => push('已发起所有权移交 MFA 确认函')}
        />
      </div>

      <VersionHistoryList
        versions={[
          { version: 'v2.4.1', summary: '升级首页 HERO 动效与 JP/FR 多币种定价', publishedAt: '今天 11:40', live: true },
          { version: 'v2.4.0', summary: '上线 TECH RUNNER 银黑限定版专题页', publishedAt: '昨天 18:15' },
        ]}
        onVisit={(v) => push(`打开 ${v.version} 线上站点预览`)}
        onRollback={(v) => push(`已触发回滚至 ${v.version} 快照`)}
      />

      <GlobalUploadTray
        visible={trayOpen}
        onClose={() => setTrayOpen(false)}
        tasks={[
          { id: 'u1', filename: 'tech-runner-studio.webp', progress: 100, status: 'done' },
          { id: 'u2', filename: 'campaign-4k-reel.mp4', progress: 64, status: 'uploading' },
        ]}
      />
    </div>
  );
}
