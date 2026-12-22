import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Cascader, DateRangePicker, DropdownMenu, MultiSelect, Select } from '../src/web';

describe('Web Custom Popups (Zero bare <select>)', () => {
  it('Select supports keyboard ArrowDown/Enter selection and click-outside dismiss', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <div>
        <Select
          label="发货承运商"
          defaultValue="sf"
          onChange={onChange}
          options={[
            { value: 'sf', label: '顺丰速运', subtitle: '次日达', group: '国内' },
            { value: 'jd', label: '京东物流', subtitle: '保价服务', group: '国内' },
            { value: 'dhl', label: 'DHL Express', subtitle: '跨境', group: '海外' },
          ]}
        />
        <button type="button">Outside</button>
      </div>,
    );

    const trigger = screen.getByRole('combobox');
    await user.click(trigger);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getByText('京东物流')).toBeInTheDocument();

    await user.keyboard('{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenCalledWith('jd', expect.objectContaining({ value: 'jd', label: '京东物流' }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    // Open again and click outside to close
    await user.click(trigger);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await user.click(screen.getByText('Outside'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('MultiSelect filters via search input and adds/removes tag chips', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <MultiSelect
        label="发布市场"
        defaultValue={['us']}
        onChange={onChange}
        options={[
          { value: 'us', label: 'US / EN 官网' },
          { value: 'jp', label: 'JP / JA 独立站' },
          { value: 'fr', label: 'FR / FR 欧洲站' },
        ]}
      />,
    );

    await user.click(screen.getByRole('combobox'));
    const search = screen.getByPlaceholderText('搜索选项...');
    await user.type(search, 'JP');

    expect(screen.getByRole('option', { name: /JP \/ JA/ })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /FR \/ FR/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole('option', { name: /JP \/ JA/ }));
    expect(onChange).toHaveBeenLastCalledWith(['us', 'jp']);

    await user.click(screen.getByLabelText('Remove US / EN 官网'));
    expect(onChange).toHaveBeenLastCalledWith(['jp']);
  });

  it('DateRangePicker switches presets and selects custom two-click range', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const refDate = new Date(2026, 11, 22); // 2026-12-22

    render(<DateRangePicker referenceDate={refDate} onChange={onChange} />);

    await user.click(screen.getByRole('button', { name: /2026-12-16/ }));
    await user.click(screen.getByRole('button', { name: '今天' }));
    expect(onChange).toHaveBeenLastCalledWith({ start: '2026-12-22', end: '2026-12-22' });

    await user.click(screen.getByRole('button', { name: '本月' }));
    expect(onChange).toHaveBeenLastCalledWith({ start: '2026-12-01', end: '2026-12-22' });

    // Custom two-click range: day 10 -> day 15
    await user.click(screen.getByRole('button', { name: '10' }));
    await user.click(screen.getByRole('button', { name: '15' }));
    expect(onChange).toHaveBeenLastCalledWith({ start: '2026-12-10', end: '2026-12-15' });
  });

  it('Cascader and DropdownMenu resolve nested selection and actions', async () => {
    const user = userEvent.setup();
    const onCascader = vi.fn();
    const onAction = vi.fn();

    render(
      <>
        <Cascader
          onChange={onCascader}
          options={[
            {
              value: 'footwear',
              label: '鞋履',
              children: [{ value: 'running', label: '跑鞋' }],
            },
          ]}
        />
        <DropdownMenu
          trigger={<span>更多操作</span>}
          items={[{ id: 'print', label: '打印面单', shortcut: '⌘P', onSelect: onAction }]}
        />
      </>,
    );

    await user.click(screen.getByText('选择类目或地区...'));
    await user.click(screen.getByText('鞋履'));
    await user.click(screen.getByText('跑鞋'));
    expect(onCascader).toHaveBeenCalledWith(['footwear', 'running'], ['鞋履', '跑鞋']);

    await user.click(screen.getByText('更多操作'));
    await user.click(screen.getByRole('menuitem', { name: /打印面单/ }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
