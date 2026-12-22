import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PermissionMatrix, type PermissionModule } from '../src/web';

const CATALOG: PermissionModule[] = [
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
          { key: 'orders.export', label: '导出明细', requires: 'orders.read', risk: 'sensitive', riskLabel: '敏感' },
        ],
      },
      {
        id: 'refunds',
        name: '售后退款',
        ops: [
          { key: 'refunds.read', label: '查看售后' },
          { key: 'refunds.approve', label: '审批退款', requires: 'refunds.read', risk: 'critical', riskLabel: '高危' },
        ],
      },
    ],
  },
];

describe('PermissionMatrix (1:1 RBAC Matrix)', () => {
  it('auto-grants prerequisite permission and displays note when checking dependent op', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<PermissionMatrix catalog={CATALOG} defaultValue={[]} onChange={onChange} />);

    await user.click(screen.getByLabelText(/确认发货/));
    expect(onChange).toHaveBeenLastCalledWith(expect.arrayContaining(['orders.ship', 'orders.read']));
    expect(screen.getByRole('status')).toHaveTextContent('已自动补齐 1 项前置依赖权限：查看订单');
    expect(screen.getByText('已选 2 项权限')).toBeInTheDocument();
  });

  it('opens cascade removal confirmation dialog when unchecking prerequisite and handles keep vs confirm', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <PermissionMatrix
        catalog={CATALOG}
        defaultValue={['orders.read', 'orders.ship', 'orders.export']}
        onChange={onChange}
      />,
    );

    // Unchecking orders.read must trigger cascade dialog listing orders.ship and orders.export
    await user.click(screen.getByLabelText(/查看订单/));
    expect(screen.getByText('取消此基础权限将连带移除以下依赖操作')).toBeInTheDocument();
    expect(screen.getAllByText('连带移除')).toHaveLength(2);

    // Click "保留权限" — grants remain intact
    await user.click(screen.getByRole('button', { name: '保留权限' }));
    expect(screen.getByText('已选 3 项权限')).toBeInTheDocument();

    // Trigger again and confirm cascade removal
    await user.click(screen.getByLabelText(/查看订单/));
    await user.click(screen.getByRole('button', { name: '确认级联移除' }));
    expect(onChange).toHaveBeenLastCalledWith([]);
    expect(screen.getByText('已选 0 项权限')).toBeInTheDocument();
  });

  it('filters by search query and supports collapse/expand all', async () => {
    const user = userEvent.setup();
    render(<PermissionMatrix catalog={CATALOG} defaultValue={['orders.read']} />);

    await user.click(screen.getByRole('button', { name: '收起全部' }));
    expect(screen.getByText(/已收起 2 个资源分组/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '展开全部' }));
    expect(screen.queryByText(/已收起 2 个资源分组/)).not.toBeInTheDocument();

    const search = screen.getByPlaceholderText(/搜索模块、资源或具体操作/);
    await user.type(search, '退款');
    expect(screen.getByText('共匹配 2 项权限')).toBeInTheDocument();
  });
});
