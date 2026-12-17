import { StyleSheet } from 'react-native';
import Theme from '../../utils/Theme';

export default StyleSheet.create({
  label: {
    fontSize: 11,
    color: Theme.colors.placeholder
  },
  data: {
    fontSize: 12,
    color: Theme.colors.text,
    width: '90%'
  },
  highlighted: {
    borderRadius: 4,
    marginLeft: -4,
    marginRight: 4,
    paddingLeft: 4
  }
});
