/**
 * @format
 */

import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import App from '../App';
import { setLanguagePreference } from '../src/i18n';
import en from '../src/i18n/locales/en.json';
import hi from '../src/i18n/locales/hi.json';

async function renderApp() {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });
  return renderer;
}

function texts(renderer: ReactTestRenderer.ReactTestRenderer) {
  return renderer.root.findAllByType(Text).map(node => node.props.children);
}

test('switching to Hindi translates the screen and persists the choice', async () => {
  const renderer = await renderApp();
  expect(texts(renderer)).toContain(en.home.tagline);

  const hindiOption = renderer.root.find(
    node =>
      node.props.accessibilityRole === 'radio' &&
      node.findAll(n => n.props.children === 'हिन्दी').length > 0,
  );
  await ReactTestRenderer.act(async () => {
    hindiOption.props.onPress();
  });

  expect(texts(renderer)).toContain(hi.home.tagline);
  expect(await AsyncStorage.getItem('proofpin.language')).toBe('hi');
});

test('restores the saved language on launch', async () => {
  await setLanguagePreference('en');
  await AsyncStorage.setItem('proofpin.language', 'hi');
  const renderer = await renderApp();
  expect(texts(renderer)).toContain(hi.language.title);
});
