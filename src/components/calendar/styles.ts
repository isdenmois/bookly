import { StyleSheet } from 'react-native-unistyles';

export const styles = StyleSheet.create(theme => ({
  title: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleText: {
    textAlign: 'center',
    flex: 1,
    color: theme.colors.textPrimary,
  },
  disabledText: {
    color: theme.colors.textDisabled,
  },
  dayText: {
    color: theme.colors.textPrimary,
  },
  dayContainer: {},
  activeDayContainer: {
    backgroundColor: theme.colors.primary,
  },
  activeDayText: {
    color: theme.colors.textInverse,
  },
  weekColumnText: {
    color: theme.colors.textSecondary,
  },
  weekColumn: {
    flex: 1,
    alignItems: 'center',
  },
  container: {
    alignItems: 'center',
    flex: 1,
    marginVertical: 5,
    paddingVertical: 10,
  },
  endDate: {
    borderBottomRightRadius: 60,
    borderTopRightRadius: 60,
  },
  startDate: {
    borderBottomLeftRadius: 60,
    borderTopLeftRadius: 60,
  },
}));
