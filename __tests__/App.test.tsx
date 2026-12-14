/**
 * @format
 */

import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { check, request, RESULTS } from 'react-native-permissions';
import App from '../App';
import { setLanguagePreference } from '../src/i18n';
import en from '../src/i18n/locales/en.json';
import hi from '../src/i18n/locales/hi.json';

type Renderer = ReactTestRenderer.ReactTestRenderer;
type Instance = ReactTestRenderer.ReactTestInstance;

const mockedCheck = check as jest.MockedFunction<typeof check>;
const mockedRequest = request as jest.MockedFunction<typeof request>;

let mounted: Renderer | undefined;

async function flush(ms = 0) {
  await ReactTestRenderer.act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

/** Renders the app and lets the splash screen finish routing. */
async function launchApp() {
  let renderer!: Renderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });
  mounted = renderer;
  await flush(2000);
  await flush();
  return renderer;
}

function textOf(node: Instance): string {
  return node.children
    .map(child => (typeof child === 'string' ? child : textOf(child)))
    .join('');
}

function texts(renderer: Renderer) {
  return renderer.root.findAllByType(Text).map(textOf);
}

async function press(renderer: Renderer, label: string) {
  const target = renderer.root
    .findAll(
      node =>
        typeof node.props.onPress === 'function' &&
        (node.props.accessibilityLabel === label ||
          node.findAllByType(Text).some(text => textOf(text) === label)),
    )
    .pop();
  if (!target) {
    throw new Error(`Nothing pressable labelled "${label}"`);
  }
  await ReactTestRenderer.act(async () => {
    await target.props.onPress();
  });
  await flush(1000);
}

beforeEach(async () => {
  jest.useFakeTimers();
  await setLanguagePreference('system');
  await AsyncStorage.clear();
  mockedCheck.mockResolvedValue(RESULTS.GRANTED);
  mockedRequest.mockResolvedValue(RESULTS.GRANTED);
});

afterEach(async () => {
  await ReactTestRenderer.act(async () => mounted?.unmount());
  mounted = undefined;
  jest.useRealTimers();
});

test('first launch shows language selection, and choosing Hindi translates and persists', async () => {
  const renderer = await launchApp();
  expect(texts(renderer)).toContain(en.language.subtitle);

  await press(renderer, 'हिन्दी, Hindi');

  expect(texts(renderer)).toContain(hi.language.subtitle);
  expect(texts(renderer)).toContain('हिन्दी में जारी रखें');
  expect(await AsyncStorage.getItem('proofpin.language')).toBe('hi');
});

test('restores the saved language on launch', async () => {
  await AsyncStorage.setItem('proofpin.language', 'hi');
  const renderer = await launchApp();
  expect(texts(renderer)).toContain(hi.language.subtitle);
});

test('onboarding leads to permissions, and granting them opens the camera', async () => {
  mockedCheck.mockResolvedValue(RESULTS.DENIED);
  const renderer = await launchApp();

  await press(renderer, 'Continue in English');
  expect(texts(renderer)).toContain(en.onboarding.step1.body);

  await press(renderer, en.onboarding.next);
  expect(texts(renderer)).toContain(en.onboarding.step2.body);

  await press(renderer, en.onboarding.skip);
  expect(texts(renderer)).toContain(en.permissions.subtitle);
  expect(texts(renderer)).toContain(en.permissions.needed);

  await press(renderer, en.permissions.allow);

  expect(mockedRequest).toHaveBeenCalledTimes(2);
  expect(texts(renderer)).toContain(en.camera.preview);
  expect(await AsyncStorage.getItem('proofpin.onboardingComplete')).toBe(
    'true',
  );
});

test('stays on permissions when the user denies access', async () => {
  mockedCheck.mockResolvedValue(RESULTS.DENIED);
  mockedRequest.mockResolvedValue(RESULTS.DENIED);
  await AsyncStorage.setItem('proofpin.onboardingComplete', 'true');
  const renderer = await launchApp();

  await press(renderer, en.permissions.allow);

  expect(texts(renderer)).toContain(en.permissions.subtitle);
  expect(texts(renderer)).not.toContain(en.camera.preview);
});

test('returning users with permissions go straight to the camera', async () => {
  await AsyncStorage.setItem('proofpin.onboardingComplete', 'true');
  const renderer = await launchApp();
  expect(texts(renderer)).toContain(en.camera.preview);
});
