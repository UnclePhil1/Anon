const { withAndroidManifest, withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const CARD_SERVICE_NAME = 'com.reactnativehce.services.CardService';
const AID_XML_CONTENT = `<host-apdu-service xmlns:android="http://schemas.android.com/apk/res/android"
  android:description="@string/app_name"
  android:requireDeviceUnlock="false">
  <aid-group android:category="other" android:description="@string/app_name">
    <aid-filter android:name="D2760000850101" />
  </aid-group>
</host-apdu-service>
`;

function ensureUsesFeature(manifest) {
  if (!manifest['uses-feature']) manifest['uses-feature'] = [];
  const exists = manifest['uses-feature'].some(
    (entry) => entry.$['android:name'] === 'android.hardware.nfc.hce'
  );
  if (!exists) {
    manifest['uses-feature'].push({
      $: {
        'android:name': 'android.hardware.nfc.hce',
        'android:required': 'true',
      },
    });
  }
}

function ensureCardService(manifest) {
  const app = manifest.application?.[0];
  if (!app) return;
  if (!app.service) app.service = [];

  const exists = app.service.some((service) => service.$['android:name'] === CARD_SERVICE_NAME);
  if (exists) return;

  app.service.push({
    $: {
      'android:name': CARD_SERVICE_NAME,
      'android:exported': 'true',
      'android:enabled': 'false',
      'android:permission': 'android.permission.BIND_NFC_SERVICE',
    },
    'intent-filter': [
      {
        action: [
          {
            $: {
              'android:name': 'android.nfc.cardemulation.action.HOST_APDU_SERVICE',
            },
          },
        ],
        category: [{ $: { 'android:name': 'android.intent.category.DEFAULT' } }],
      },
    ],
    'meta-data': [
      {
        $: {
          'android:name': 'android.nfc.cardemulation.host_apdu_service',
          'android:resource': '@xml/aid_list',
        },
      },
    ],
  });
}

module.exports = function withReactNativeHce(config) {
  config = withAndroidManifest(config, (mod) => {
    const manifest = mod.modResults.manifest;
    ensureUsesFeature(manifest);
    ensureCardService(manifest);
    return mod;
  });

  config = withDangerousMod(config, [
    'android',
    async (mod) => {
      const xmlDir = path.join(mod.modRequest.platformProjectRoot, 'app', 'src', 'main', 'res', 'xml');
      const aidFile = path.join(xmlDir, 'aid_list.xml');
      await fs.promises.mkdir(xmlDir, { recursive: true });
      await fs.promises.writeFile(aidFile, AID_XML_CONTENT, 'utf8');
      return mod;
    },
  ]);

  return config;
};
