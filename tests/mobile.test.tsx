import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  MobileAccountSecurity,
  MobileDarkStudio,
  MobileProductStage,
  MobileProfileHub,
  MobileProgressiveAuth,
} from '../src/mobile';

describe('Editorial Mobile Component Kit', () => {
  it('MobileProgressiveAuth advances from step 1 to step 2 OTP and switches country codes', async () => {
    const user = userEvent.setup();
    const onAuth = vi.fn();

    render(<MobileProgressiveAuth onAuthenticated={onAuth} />);
    expect(screen.getByText('欢迎回来')).toBeInTheDocument();

    // Open country code bottom sheet and pick +852
    await user.click(screen.getByRole('button', { name: '+86' }));
    await user.click(screen.getByText('中国香港'));
    expect(screen.getByRole('button', { name: '+852' })).toBeInTheDocument();

    // Advance to step 2
    await user.click(screen.getByRole('button', { name: '继续' }));
    expect(screen.getByText('输入验证码')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '验证并进入店铺' }));
    expect(onAuth).toHaveBeenCalledTimes(1);
  });

  it('MobileProfileHub switches active store via bottom sheet and opens logout action sheet', async () => {
    const user = userEvent.setup();
    const onLogout = vi.fn();

    render(<MobileProfileHub onLogout={onLogout} />);
    expect(screen.getByText('AURORA 旗舰店')).toBeInTheDocument();

    await user.click(screen.getByText('AURORA 旗舰店'));
    await user.click(screen.getByText('FORM/01 独立站'));
    expect(screen.getByText('FORM/01 独立站')).toBeInTheDocument();

    await user.click(screen.getByText('切换账号或退出'));
    await user.click(screen.getByRole('button', { name: '退出当前登录' }));
    expect(onLogout).toHaveBeenCalledTimes(1);
  });

  it('MobileAccountSecurity toggles Face ID switch and signs out remote desktop session', async () => {
    const user = userEvent.setup();
    render(<MobileAccountSecurity />);

    const faceIdSwitch = screen.getByRole('switch', { name: 'Face ID 快速登录' });
    expect(faceIdSwitch).toHaveAttribute('aria-checked', 'true');
    await user.click(faceIdSwitch);
    expect(faceIdSwitch).toHaveAttribute('aria-checked', 'false');

    await user.click(screen.getByText('登录设备与会话'));
    expect(screen.getByText('Desktop · Chrome')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '下线' }));
    expect(screen.getByText('1 台在线')).toBeInTheDocument();
  });

  it('MobileProductStage switches multi-locale PDP and MobileDarkStudio switches OLED studio fx', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    const onGen = vi.fn();

    render(
      <>
        <MobileProductStage onAddToBag={onAdd} />
        <MobileDarkStudio onGenerate={onGen} />
      </>,
    );

    // Switch locale to FR / FR
    await user.click(screen.getByRole('button', { name: 'US / EN' }));
    await user.click(screen.getByText('FR / FR · Français'));
    expect(screen.getByText('Ajouter au panier')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '42' }));
    await user.click(screen.getByRole('button', { name: /Ajouter au panier/ }));
    expect(onAdd).toHaveBeenCalledWith({ size: '42', locale: 'FR / FR' });

    // Switch OLED studio tile
    await user.click(screen.getByRole('button', { name: 'Background' }));
    expect(screen.getByText('赛博玄武岩场景置换')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Create with AI' }));
    await user.click(screen.getByRole('button', { name: '立即生成 4 张精修图' }));
    expect(onGen).toHaveBeenCalledWith(expect.objectContaining({ fx: 'background' }));
  });
});
