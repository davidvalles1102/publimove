import { Image } from 'react-native';

const logoAsset = require('../assets/logo.png');

export default function PMLogoMark({ size = 36 }) {
  return (
    <Image
      source={logoAsset}
      style={{ width: size, height: size }}
      resizeMode="contain"
    />
  );
}
