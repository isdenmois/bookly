jest.mock('@react-native-async-storage/async-storage', () => {});
jest.mock('@react-native-vector-icons/fontawesome5', () => {
  const { Text } = require('react-native');

  return { FontAwesome5: Text, default: Text };
});
jest.mock('react-native-modal-datetime-picker', () => {});
