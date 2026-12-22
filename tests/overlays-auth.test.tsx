import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  DangerZoneCard,
  KeyValueJsonEditor,
  OtpInput,
  RefundCalculatorModal,
  SlideOverDrawer,
} from '../src/web';

describe('Web Auth, Overlays & Domain Components', () => {
  it('OtpInput auto-advances on typing and supports 6-digit paste', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();

    render(<OtpInput onComplete={onComplete} />);
    const inputs = screen.getAllByRole('textbox');
    expect(inputs).toHaveLength(6);

    await user.click(inputs[0]);
    await user.paste('654321');
    expect(onComplete).toHaveBeenCalledWith('654321');
    expect((inputs[5] as HTMLInputElement).value).toBe('1');
  });

  it('SlideOverDrawer renders 3-axis grid and switches internal tabs', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <SlideOverDrawer
        open
        onClose={onClose}
        title="#DEMO-1024"
        stateAxes={[
          { label: '支付轴', value: '已支付', tone: 'success' },
          { label: '履约轴', value: '待发货', tone: 'accent' },
          { label: '售后轴', value: '无争议' },
        ]}
        tabs={[
          { id: 'overview', label: '概览', content: <div>概览正文</div> },
          { id: 'audit', label: '审计时间轴', content: <div>审计正文</div> },
        ]}
      />,
    );

    expect(screen.getByText('#DEMO-1024')).toBeInTheDocument();
    expect(screen.getByText('概览正文')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: '审计时间轴' }));
    expect(screen.getByText('审计正文')).toBeInTheDocument();
  });

  it('RefundCalculatorModal dynamically sums checked items', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <RefundCalculatorModal
        open
        onClose={() => {}}
        onSubmit={onSubmit}
        items={[
          { id: 'item', label: '商品本体', amount: 699, defaultChecked: true },
          { id: 'ship', label: '原单运费', amount: 18 },
        ]}
      />,
    );

    expect(screen.getAllByText('¥ 699').length).toBeGreaterThan(0);
    await user.click(screen.getByLabelText(/原单运费/));
    expect(screen.getByText('¥ 717')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '确认原路退款' }));
    expect(onSubmit).toHaveBeenCalledWith(['item', 'ship'], 717);
  });

  it('DangerZoneCard stays locked until exact keyword is typed', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();

    render(
      <DangerZoneCard
        description="高危移交"
        actionLabel="发起移交"
        confirmKeyword="AURORA"
        onConfirm={onConfirm}
      />,
    );

    await user.click(screen.getByRole('button', { name: '发起移交' }));
    const confirmBtn = screen.getByRole('button', { name: '确认执行' });
    expect(confirmBtn).toBeDisabled();

    await user.type(screen.getByPlaceholderText('输入 AURORA 确认'), 'AURORA');
    expect(confirmBtn).not.toBeDisabled();
    await user.click(confirmBtn);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('KeyValueJsonEditor switches cleanly between visual KV and Raw JSON', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<KeyValueJsonEditor defaultValue={{ CURRENCY: 'CNY' }} onChange={onChange} />);
    await user.click(screen.getByRole('button', { name: '切 Raw JSON' }));

    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveValue('{\n  "CURRENCY": "CNY"\n}');

    await user.clear(textarea);
    await user.type(textarea, '{{"CURRENCY":"USD"}');
    await user.click(screen.getByRole('button', { name: '切可视表单' }));
    expect(onChange).toHaveBeenLastCalledWith({ CURRENCY: 'USD' });
  });
});
