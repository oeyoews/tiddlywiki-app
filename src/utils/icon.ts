import path from 'path';
import { nativeImage, nativeTheme } from 'electron';
import { config } from '@/utils/config';
import { getPlatform } from '@/utils/getPlatform';
import { processEnv } from '@/main';
import { log } from '@/utils/logger';

// **缓存对象**（key: `name-size`，value: `nativeImage`）
const iconCache = new Map<string, Electron.NativeImage>();

const TrayIconSize: Record<string, number> = {
  windows: 16,
  macOs: 22,
  linux: 32,
};

function loadMenuPng(name: string, size: number) {
  const iconPath = path.join(
    processEnv.VITE_PUBLIC,
    'assets/menu',
    `${name}.png`
  );
  const image = nativeImage
    .createFromPath(iconPath)
    .resize({ width: size, height: size, quality: 'best' });

  if (image.isEmpty()) {
    log.warn('Icon missing or empty:', iconPath);
  }
  return image;
}

export const getMenuIcon = (
  name: IMenuIcon,
  size: number = 16,
  force = false
) => {
  // 每次读取配置，避免模块加载时缓存导致切换无效
  if (!config.get('icon') && !force) return;

  const cacheKey = `${name}-${size}`;
  if (iconCache.has(cacheKey)) {
    return iconCache.get(cacheKey)!;
  }

  const image = loadMenuPng(name, size);

  // **缓存结果**
  iconCache.set(cacheKey, image);
  return image;
};

export const twImage = (size: number = 16) => getMenuIcon('tw-light', size); // 使用缓存

// 强制显示图标
export const getAppIcon = (
  size: number = 22,
  darkmode: 'auto' | 'tw-dark' | 'tw-light' = 'auto'
) => {
  if (darkmode !== 'auto') {
    return getMenuIcon(darkmode, size, true);
  } else {
    return nativeTheme.shouldUseDarkColors
      ? getMenuIcon('tw-dark', size, true)
      : getMenuIcon('tw-light', size, true);
  }
};

/** 托盘专用：平台尺寸 + 保证在深色任务栏可见（Win11 常见） */
export const getTrayIcon = () => {
  const platform = getPlatform();
  const size = TrayIconSize[platform] ?? TrayIconSize.windows;
  const cacheKey = `tray-${platform}-${size}`;
  if (iconCache.has(cacheKey)) {
    return iconCache.get(cacheKey)!;
  }

  // macOS：黑底透明图 + template，系统自动适配菜单栏
  // Windows/Linux：用 tw-dark（浅色六边形），避免纯黑图标在深色任务栏上“空白”
  let image =
    platform === 'macOs'
      ? loadMenuPng('tw-light', size)
      : loadMenuPng('tw-dark', size);

  if (image.isEmpty()) {
    image = loadMenuPng(platform === 'macOs' ? 'tw-dark' : 'tw-light', size);
  }

  if (platform === 'macOs' && !image.isEmpty()) {
    image.setTemplateImage(true);
  }

  iconCache.set(cacheKey, image);
  return image;
};

export const getAppIcon2 = (
  size: number = 22,
  darkmode: 'auto' | 'tw-dark' | 'tw-light' = 'auto'
) => {
  if (darkmode !== 'auto') {
    return getMenuIcon(darkmode, size);
  } else {
    return nativeTheme.shouldUseDarkColors
      ? getMenuIcon('tw-dark', size)
      : getMenuIcon('tw-light', size);
  }
};

// TODO: 动态更新监听
export const getWikiFolderIcon = (
  size: number = 16,
  darkmode: 'auto' | 'folder-wiki1-dark' | 'folder-wiki1-light' = 'auto'
) => {
  if (darkmode !== 'auto') {
    return getMenuIcon(darkmode, size);
  } else {
    return nativeTheme.shouldUseDarkColors
      ? getMenuIcon('folder-wiki1-dark', size)
      : getMenuIcon('folder-wiki1-light', size);
  }
};

// @ts-ignore
export const getFolderIcon = () => getMenuIcon(`folder-${getPlatform()}`);
