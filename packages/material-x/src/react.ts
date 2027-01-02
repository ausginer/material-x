// oxlint-disable typescript/no-namespace, no-unused-vars
import type { DetailedHTMLProps, HTMLAttributes } from 'react';
import type Badge from './badge/badge.ts';
import type {
  BadgeCSSProperties,
  BadgeEvents,
  BadgeProperties,
} from './badge/badge.ts';
import type BottomSheet from './bottom-sheet/bottom-sheet.ts';
import type {
  BottomSheetCSSProperties,
  BottomSheetEvents,
  BottomSheetProperties,
} from './bottom-sheet/bottom-sheet.ts';
import type Button from './button/button.ts';
import type {
  ButtonCSSProperties,
  ButtonEvents,
  ButtonProperties,
} from './button/button.ts';
import type IconButton from './button/icon-button.ts';
import type {
  IconButtonCSSProperties,
  IconButtonEvents,
  IconButtonProperties,
  SwitchIconButtonCSSProperties,
  SwitchIconButtonEvents,
  SwitchIconButtonProperties,
} from './button/IconButtonCore.ts';
import type LinkButton from './button/link-button.ts';
import type {
  LinkButtonCSSProperties,
  LinkButtonEvents,
  LinkButtonProps,
} from './button/link-button.ts';
import type LinkIconButton from './button/link-icon-button.ts';
import type {
  LinkIconButtonCSSProperties,
  LinkIconButtonEvents,
  LinkIconButtonProperties,
} from './button/link-icon-button.ts';
import type SplitButton from './button/split-button.ts';
import type {
  SplitButtonCSSProperties,
  SplitButtonEvents,
  SplitButtonProperties,
} from './button/split-button.ts';
import type SwitchButton from './button/switch-button.ts';
import type {
  SwitchButtonCSSProperties,
  SwitchButtonEvents,
  SwitchButtonProperties,
} from './button/switch-button.ts';
import type SwitchIconButton from './button/switch-icon-button.ts';
import type {
  ButtonGroupCSSProperties,
  ButtonGroupEvents,
  ButtonGroupProperties,
} from './button-group/button-group.ts';
import type ButtonGroup from './button-group/button-group.ts';
import type {
  ConnectedButtonGroupCSSProperties,
  ConnectedButtonGroupEvents,
  ConnectedButtonGroupProperties,
} from './button-group/connected-button-group.ts';
import type ConnectedButtonGroup from './button-group/connected-button-group.ts';
import type ButtonCard from './card/button-card.ts';
import type {
  ButtonCardCSSProperties,
  ButtonCardEvents,
  ButtonCardProperties,
} from './card/button-card.ts';
import type {
  CardCSSProperties,
  CardEvents,
  CardProperties,
} from './card/card.ts';
import type Card from './card/card.ts';
import type LinkCard from './card/link-card.ts';
import type {
  LinkCardCSSProperties,
  LinkCardEvents,
  LinkCardProperties,
} from './card/link-card.ts';
import type CarouselButtonItem from './carousel/carousel-button-item.ts';
import type {
  CarouselButtonItemCSSProperties,
  CarouselButtonItemEvents,
  CarouselButtonItemProperties,
} from './carousel/carousel-button-item.ts';
import type CarouselItem from './carousel/carousel-item.ts';
import type {
  CarouselItemCSSProperties,
  CarouselItemEvents,
  CarouselItemProperties,
} from './carousel/carousel-item.ts';
import type CarouselLinkItem from './carousel/carousel-link-item.ts';
import type {
  CarouselLinkItemCSSProperties,
  CarouselLinkItemEvents,
  CarouselLinkItemProperties,
} from './carousel/carousel-link-item.ts';
import type {
  CarouselCSSProperties,
  CarouselEvents,
  CarouselProperties,
} from './carousel/carousel.ts';
import type Carousel from './carousel/carousel.ts';
import type Checkbox from './checkbox/checkbox.ts';
import type {
  CheckboxCSSProperties,
  CheckboxEvents,
  CheckboxProperties,
} from './checkbox/checkbox.ts';
import type { ChipSetEvents, ChipSetProperties } from './chip/chip-set.ts';
import type ChipSet from './chip/chip-set.ts';
import type {
  FilterChipEvents,
  FilterChipProperties,
} from './chip/filter-chip.ts';
import type FilterChip from './chip/filter-chip.ts';
import type {
  InputChipEvents,
  InputChipProperties,
} from './chip/input-chip.ts';
import type InputChip from './chip/input-chip.ts';
import type ModalDatePicker from './date-picker/modal-date-picker.ts';
import type {
  ModalDatePickerEvents,
  ModalDatePickerProperties,
} from './date-picker/modal-date-picker.ts';
import type Dialog from './dialog/dialog.ts';
import type { DialogEvents, DialogProperties } from './dialog/dialog.ts';
import type Divider from './divider/divider.ts';
import type {
  DividerCSSProperties,
  DividerEvents,
  DividerProperties,
} from './divider/divider.ts';
import type FAB from './fab/fab.ts';
import type { FABCSSProperties, FABEvents, FABProperties } from './fab/fab.ts';
import type LinkFAB from './fab/link-fab.ts';
import type {
  LinkFABCSSProperties,
  LinkFABEvents,
  LinkFABProperties,
} from './fab/link-fab.ts';
import type FABMenuItem from './fab-menu/fab-menu-item.ts';
import type {
  FABMenuItemCSSProperties,
  FABMenuItemEvents,
  FABMenuItemProperties,
} from './fab-menu/fab-menu-item.ts';
import type FABMenu from './fab-menu/fab-menu.ts';
import type {
  FABMenuCSSProperties,
  FABMenuEvents,
  FABMenuProperties,
} from './fab-menu/fab-menu.ts';
import type Icon from './icon/icon.ts';
import type {
  IconCSSProperties,
  IconEvents,
  IconProperties,
} from './icon/icon.ts';
import type ListButtonItem from './list/list-button-item.ts';
import type {
  ListButtonItemCSSProperties,
  ListButtonItemEvents,
  ListButtonItemProperties,
} from './list/list-button-item.ts';
import type ListItem from './list/list-item.ts';
import type {
  ListItemCSSProperties,
  ListItemEvents,
  ListItemProperties,
} from './list/list-item.ts';
import type ListLinkItem from './list/list-link-item.ts';
import type {
  ListLinkItemCSSProperties,
  ListLinkItemEvents,
  ListLinkItemProperties,
} from './list/list-link-item.ts';
import type List from './list/list.ts';
import type {
  ListCSSProperties,
  ListEvents,
  ListProperties,
} from './list/list.ts';
import type SortableList from './list/sortable-list.ts';
import type {
  SortableListCSSProperties,
  SortableListEvents,
  SortableListProperties,
} from './list/sortable-list.ts';
import type {
  LoadingIndicatorCSSProperties,
  LoadingIndicatorEvents,
  LoadingIndicatorProperties,
} from './loading-indicator/loading-indicator.ts';
import type LoadingIndicator from './loading-indicator/loading-indicator.ts';
import type MenuItem from './menu/menu-item.ts';
import type {
  MenuCSSProperties,
  MenuEvents,
  MenuItemCSSProperties,
  MenuItemEvents,
  MenuItemProperties,
  MenuProperties,
} from './menu/menu.ts';
import type Menu from './menu/menu.ts';
import type NavigationBar from './navigation/navigation-bar.ts';
import type {
  NavigationBarCSSProperties,
  NavigationBarEvents,
  NavigationBarProperties,
} from './navigation/navigation-bar.ts';
import type NavigationItem from './navigation/navigation-item.ts';
import type {
  NavigationItemCSSProperties,
  NavigationItemEvents,
  NavigationItemProperties,
} from './navigation/navigation-item.ts';
import type NavigationRail from './navigation/navigation-rail.ts';
import type {
  NavigationRailCSSProperties,
  NavigationRailEvents,
  NavigationRailProperties,
} from './navigation/navigation-rail.ts';
import type {
  CircularProgressIndicatorCSSProperties,
  CircularProgressIndicatorEvents,
  CircularProgressIndicatorProperties,
} from './progress-indicator/circular-progress-indicator.ts';
import type CircularProgressIndicator from './progress-indicator/circular-progress-indicator.ts';
import type {
  LinearProgressIndicatorCSSProperties,
  LinearProgressIndicatorEvents,
  LinearProgressIndicatorProperties,
} from './progress-indicator/linear-progress-indicator.ts';
import type LinearProgressIndicator from './progress-indicator/linear-progress-indicator.ts';
import type Radio from './radio/radio.ts';
import type {
  RadioCSSProperties,
  RadioEvents,
  RadioProperties,
} from './radio/radio.ts';
import type {
  ScrollFieldEvents,
  ScrollFieldProperties,
} from './scroll-field/scroll-field.ts';
import type ScrollField from './scroll-field/scroll-field.ts';
import type {
  SearchBarEvents,
  SearchBarProperties,
} from './search/search-bar.ts';
import type SearchBar from './search/search-bar.ts';
import type {
  SearchViewEvents,
  SearchViewProperties,
} from './search/search-view.ts';
import type SearchView from './search/search-view.ts';
import type Option from './select/option.ts';
import type {
  OptionCSSProperties,
  OptionEvents,
  OptionProperties,
} from './select/option.ts';
import type Select from './select/select.ts';
import type {
  SelectCSSProperties,
  SelectEvents,
  SelectProperties,
} from './select/select.ts';
import type SideSheet from './side-sheet/side-sheet.ts';
import type {
  SideSheetCSSProperties,
  SideSheetEvents,
  SideSheetProperties,
} from './side-sheet/side-sheet.ts';
import type Slider from './slider/slider.ts';
import type {
  SliderCSSProperties,
  SliderEvents,
  SliderProperties,
} from './slider/slider.ts';
import type Snackbar from './snackbar/snackbar.ts';
import type {
  SnackbarEvents,
  SnackbarProperties,
} from './snackbar/snackbar.ts';
import type Switch from './switch/switch.ts';
import type {
  SwitchCSSProperties,
  SwitchEvents,
  SwitchProperties,
} from './switch/switch.ts';
import type LinkTab from './tabs/link-tab.ts';
import type {
  LinkTabCSSProperties,
  LinkTabEvents,
  LinkTabProperties,
} from './tabs/link-tab.ts';
import type LinkTabs from './tabs/link-tabs.ts';
import type {
  LinkTabsCSSProperties,
  LinkTabsEvents,
  LinkTabsProperties,
} from './tabs/link-tabs.ts';
import type TabPanel from './tabs/tab-panel.ts';
import type {
  TabPanelCSSProperties,
  TabPanelEvents,
  TabPanelProperties,
} from './tabs/tab-panel.ts';
import type Tab from './tabs/tab.ts';
import type { TabCSSProperties, TabEvents, TabProperties } from './tabs/tab.ts';
import type Tabs from './tabs/tabs.ts';
import type {
  TabsCSSProperties,
  TabsEvents,
  TabsProperties,
} from './tabs/tabs.ts';
import type MultilineTextField from './text-field/multiline-text-field.ts';
import type TextField from './text-field/text-field.ts';
import type {
  TextFieldCSSProperties,
  TextFieldEvents,
  TextFieldProperties,
} from './text-field/TextFieldCore.ts';
import type ModalTimePicker from './time-picker/modal-time-picker.ts';
import type {
  ModalTimePickerEvents,
  ModalTimePickerProperties,
} from './time-picker/modal-time-picker.ts';
import type {
  TimePickerEvents,
  TimePickerProperties,
} from './time-picker/time-picker.ts';
import type TimePicker from './time-picker/time-picker.ts';
import type DockedToolbar from './toolbar/docked-toolbar.ts';
import type {
  DockedToolbarCSSProperties,
  DockedToolbarEvents,
  DockedToolbarProperties,
} from './toolbar/docked-toolbar.ts';
import type FloatingToolbar from './toolbar/floating-toolbar.ts';
import type {
  FloatingToolbarCSSProperties,
  FloatingToolbarEvents,
  FloatingToolbarProperties,
} from './toolbar/floating-toolbar.ts';
import type RichTooltip from './tooltip/rich-tooltip.ts';
import type {
  RichTooltipCSSProperties,
  RichTooltipEvents,
  RichTooltipProperties,
} from './tooltip/rich-tooltip.ts';
import type Tooltip from './tooltip/tooltip.ts';
import type {
  TooltipCSSProperties,
  TooltipEvents,
  TooltipProperties,
} from './tooltip/tooltip.ts';
import type TopAppBar from './top-app-bar/top-app-bar.ts';
import type {
  TopAppBarCSSProperties,
  TopAppBarEvents,
  TopAppBarProperties,
} from './top-app-bar/top-app-bar.ts';

type JSXWrapper<
  C extends HTMLElement,
  P extends Record<string, unknown>,
  E extends Record<string, Event>,
> = DetailedHTMLProps<
  Omit<HTMLAttributes<C>, keyof P> &
    P & {
      [K in keyof E as `on${K & string}`]?: (event: E[K]) => void;
    },
  C
>;

type BadgeJSX = JSXWrapper<Badge, BadgeProperties, BadgeEvents>;

type BottomSheetJSX = JSXWrapper<
  BottomSheet,
  BottomSheetProperties,
  BottomSheetEvents
>;

type ButtonJSX = JSXWrapper<Button, ButtonProperties, ButtonEvents>;

type IconButtonJSX = JSXWrapper<
  IconButton,
  IconButtonProperties,
  IconButtonEvents
>;

type LinkButtonJSX = JSXWrapper<LinkButton, LinkButtonProps, LinkButtonEvents>;
type LinkIconButtonJSX = JSXWrapper<
  LinkIconButton,
  LinkIconButtonProperties,
  LinkIconButtonEvents
>;

type SplitButtonJSX = JSXWrapper<
  SplitButton,
  SplitButtonProperties,
  SplitButtonEvents
>;

type SwitchButtonJSX = JSXWrapper<
  SwitchButton,
  SwitchButtonProperties,
  SwitchButtonEvents
>;

type SwitchIconButtonJSX = JSXWrapper<
  SwitchIconButton,
  SwitchIconButtonProperties,
  SwitchIconButtonEvents
>;

type ButtonGroupJSX = JSXWrapper<
  ButtonGroup,
  ButtonGroupProperties,
  ButtonGroupEvents
>;

type ConnectedButtonGroupJSX = JSXWrapper<
  ConnectedButtonGroup,
  ConnectedButtonGroupProperties,
  ConnectedButtonGroupEvents
>;

type ChipSetJSX = JSXWrapper<ChipSet, ChipSetProperties, ChipSetEvents>;
type FilterChipJSX = JSXWrapper<
  FilterChip,
  FilterChipProperties,
  FilterChipEvents
>;
type InputChipJSX = JSXWrapper<InputChip, InputChipProperties, InputChipEvents>;
type FABJSX = JSXWrapper<FAB, FABProperties, FABEvents>;
type LinkFABJSX = JSXWrapper<LinkFAB, LinkFABProperties, LinkFABEvents>;

type FABMenuJSX = JSXWrapper<FABMenu, FABMenuProperties, FABMenuEvents>;
type FABMenuItemJSX = JSXWrapper<
  FABMenuItem,
  FABMenuItemProperties,
  FABMenuItemEvents
>;

type IconJSX = JSXWrapper<Icon, IconProperties, IconEvents>;

type LoadingIndicatorJSX = JSXWrapper<
  LoadingIndicator,
  LoadingIndicatorProperties,
  LoadingIndicatorEvents
>;

type MenuJSX = JSXWrapper<Menu, MenuProperties, MenuEvents>;

type MenuItemJSX = JSXWrapper<MenuItem, MenuItemProperties, MenuItemEvents>;
type LinearProgressIndicatorJSX = JSXWrapper<
  LinearProgressIndicator,
  LinearProgressIndicatorProperties,
  LinearProgressIndicatorEvents
>;

type CircularProgressIndicatorJSX = JSXWrapper<
  CircularProgressIndicator,
  CircularProgressIndicatorProperties,
  CircularProgressIndicatorEvents
>;

type CardJSX = JSXWrapper<Card, CardProperties, CardEvents>;
type LinkCardJSX = JSXWrapper<LinkCard, LinkCardProperties, LinkCardEvents>;
type ButtonCardJSX = JSXWrapper<
  ButtonCard,
  ButtonCardProperties,
  ButtonCardEvents
>;

type CarouselJSX = JSXWrapper<Carousel, CarouselProperties, CarouselEvents>;
type CarouselItemJSX = JSXWrapper<
  CarouselItem,
  CarouselItemProperties,
  CarouselItemEvents
>;
type CarouselButtonItemJSX = JSXWrapper<
  CarouselButtonItem,
  CarouselButtonItemProperties,
  CarouselButtonItemEvents
>;
type CarouselLinkItemJSX = JSXWrapper<
  CarouselLinkItem,
  CarouselLinkItemProperties,
  CarouselLinkItemEvents
>;

type CheckboxJSX = JSXWrapper<Checkbox, CheckboxProperties, CheckboxEvents>;

type ModalDatePickerJSX = JSXWrapper<
  ModalDatePicker,
  ModalDatePickerProperties,
  ModalDatePickerEvents
>;

type DialogJSX = JSXWrapper<Dialog, DialogProperties, DialogEvents>;

type DividerJSX = JSXWrapper<Divider, DividerProperties, DividerEvents>;

type RadioJSX = JSXWrapper<Radio, RadioProperties, RadioEvents>;

type SelectJSX = JSXWrapper<Select, SelectProperties, SelectEvents>;

type OptionJSX = JSXWrapper<Option, OptionProperties, OptionEvents>;

type SideSheetJSX = JSXWrapper<SideSheet, SideSheetProperties, SideSheetEvents>;

type SliderJSX = JSXWrapper<Slider, SliderProperties, SliderEvents>;

type SnackbarJSX = JSXWrapper<Snackbar, SnackbarProperties, SnackbarEvents>;

type SwitchJSX = JSXWrapper<Switch, SwitchProperties, SwitchEvents>;

type ListJSX = JSXWrapper<List, ListProperties, ListEvents>;

type ListItemJSX = JSXWrapper<ListItem, ListItemProperties, ListItemEvents>;

type ListButtonItemJSX = JSXWrapper<
  ListButtonItem,
  ListButtonItemProperties,
  ListButtonItemEvents
>;

type ListLinkItemJSX = JSXWrapper<
  ListLinkItem,
  ListLinkItemProperties,
  ListLinkItemEvents
>;

type SortableListJSX = JSXWrapper<
  SortableList,
  SortableListProperties,
  SortableListEvents
>;

type TextFieldJSX = JSXWrapper<TextField, TextFieldProperties, TextFieldEvents>;
type MultilineTextFieldJSX = JSXWrapper<
  MultilineTextField,
  TextFieldProperties,
  TextFieldEvents
>;

type NavigationBarJSX = JSXWrapper<
  NavigationBar,
  NavigationBarProperties,
  NavigationBarEvents
>;

type NavigationItemJSX = JSXWrapper<
  NavigationItem,
  NavigationItemProperties,
  NavigationItemEvents
>;

type ScrollFieldJSX = JSXWrapper<
  ScrollField,
  ScrollFieldProperties,
  ScrollFieldEvents
>;

type SearchBarJSX = JSXWrapper<SearchBar, SearchBarProperties, SearchBarEvents>;

type SearchViewJSX = JSXWrapper<
  SearchView,
  SearchViewProperties,
  SearchViewEvents
>;

type NavigationRailJSX = JSXWrapper<
  NavigationRail,
  NavigationRailProperties,
  NavigationRailEvents
>;

type TabsJSX = JSXWrapper<Tabs, TabsProperties, TabsEvents>;

type TabJSX = JSXWrapper<Tab, TabProperties, TabEvents>;

type TabPanelJSX = JSXWrapper<TabPanel, TabPanelProperties, TabPanelEvents>;

type LinkTabsJSX = JSXWrapper<LinkTabs, LinkTabsProperties, LinkTabsEvents>;

type LinkTabJSX = JSXWrapper<LinkTab, LinkTabProperties, LinkTabEvents>;

type ModalTimePickerJSX = JSXWrapper<
  ModalTimePicker,
  ModalTimePickerProperties,
  ModalTimePickerEvents
>;

type TimePickerJSX = JSXWrapper<
  TimePicker,
  TimePickerProperties,
  TimePickerEvents
>;

type DockedToolbarJSX = JSXWrapper<
  DockedToolbar,
  DockedToolbarProperties,
  DockedToolbarEvents
>;

type FloatingToolbarJSX = JSXWrapper<
  FloatingToolbar,
  FloatingToolbarProperties,
  FloatingToolbarEvents
>;

type TooltipJSX = JSXWrapper<Tooltip, TooltipProperties, TooltipEvents>;
type RichTooltipJSX = JSXWrapper<
  RichTooltip,
  RichTooltipProperties,
  RichTooltipEvents
>;

type TopAppBarJSX = JSXWrapper<TopAppBar, TopAppBarProperties, TopAppBarEvents>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'mx-badge': BadgeJSX;
      'mx-bottom-sheet': BottomSheetJSX;
      'mx-button': ButtonJSX;
      'mx-icon-button': IconButtonJSX;
      'mx-link-button': LinkButtonJSX;
      'mx-link-icon-button': LinkIconButtonJSX;
      'mx-split-button': SplitButtonJSX;
      'mx-switch-button': SwitchButtonJSX;
      'mx-switch-icon-button': SwitchIconButtonJSX;
      'mx-button-group': ButtonGroupJSX;
      'mx-connected-button-group': ConnectedButtonGroupJSX;
      'mx-card': CardJSX;
      'mx-link-card': LinkCardJSX;
      'mx-button-card': ButtonCardJSX;
      'mx-carousel': CarouselJSX;
      'mx-carousel-item': CarouselItemJSX;
      'mx-carousel-button-item': CarouselButtonItemJSX;
      'mx-carousel-link-item': CarouselLinkItemJSX;
      'mx-checkbox': CheckboxJSX;
      'mx-chip-set': ChipSetJSX;
      'mx-filter-chip': FilterChipJSX;
      'mx-input-chip': InputChipJSX;
      'mx-modal-date-picker': ModalDatePickerJSX;
      'mx-dialog': DialogJSX;
      'mx-divider': DividerJSX;
      'mx-fab': FABJSX;
      'mx-link-fab': LinkFABJSX;
      'mx-fab-menu': FABMenuJSX;
      'mx-fab-menu-item': FABMenuItemJSX;
      'mx-list': ListJSX;
      'mx-list-item': ListItemJSX;
      'mx-list-button-item': ListButtonItemJSX;
      'mx-list-link-item': ListLinkItemJSX;
      'mx-sortable-list': SortableListJSX;
      'mx-radio': RadioJSX;
      'mx-scroll-field': ScrollFieldJSX;
      'mx-search-bar': SearchBarJSX;
      'mx-search-view': SearchViewJSX;
      'mx-select': SelectJSX;
      'mx-option': OptionJSX;
      'mx-side-sheet': SideSheetJSX;
      'mx-slider': SliderJSX;
      'mx-snackbar': SnackbarJSX;
      'mx-switch': SwitchJSX;
      'mx-icon': IconJSX;
      'mx-loading-indicator': LoadingIndicatorJSX;
      'mx-menu': MenuJSX;
      'mx-menu-item': MenuItemJSX;
      'mx-navigation-bar': NavigationBarJSX;
      'mx-navigation-item': NavigationItemJSX;
      'mx-navigation-rail': NavigationRailJSX;
      'mx-linear-progress-indicator': LinearProgressIndicatorJSX;
      'mx-circular-progress-indicator': CircularProgressIndicatorJSX;
      'mx-tabs': TabsJSX;
      'mx-tab': TabJSX;
      'mx-tab-panel': TabPanelJSX;
      'mx-link-tabs': LinkTabsJSX;
      'mx-link-tab': LinkTabJSX;
      'mx-text-field': TextFieldJSX;
      'mx-multiline-text-field': MultilineTextFieldJSX;
      'mx-modal-time-picker': ModalTimePickerJSX;
      'mx-time-picker': TimePickerJSX;
      'mx-docked-toolbar': DockedToolbarJSX;
      'mx-floating-toolbar': FloatingToolbarJSX;
      'mx-tooltip': TooltipJSX;
      'mx-rich-tooltip': RichTooltipJSX;
      'mx-top-app-bar': TopAppBarJSX;
    }
  }
  export interface CSSProperties
    extends
      BadgeCSSProperties,
      BottomSheetCSSProperties,
      ButtonCSSProperties,
      IconButtonCSSProperties,
      LinkButtonCSSProperties,
      LinkIconButtonCSSProperties,
      SplitButtonCSSProperties,
      SwitchButtonCSSProperties,
      SwitchIconButtonCSSProperties,
      ButtonGroupCSSProperties,
      ConnectedButtonGroupCSSProperties,
      CardCSSProperties,
      LinkCardCSSProperties,
      ButtonCardCSSProperties,
      CarouselCSSProperties,
      CarouselItemCSSProperties,
      CarouselButtonItemCSSProperties,
      CarouselLinkItemCSSProperties,
      CheckboxCSSProperties,
      DividerCSSProperties,
      FABCSSProperties,
      LinkFABCSSProperties,
      FABMenuCSSProperties,
      FABMenuItemCSSProperties,
      IconCSSProperties,
      ListCSSProperties,
      LoadingIndicatorCSSProperties,
      MenuCSSProperties,
      MenuItemCSSProperties,
      NavigationBarCSSProperties,
      NavigationItemCSSProperties,
      NavigationRailCSSProperties,
      LinearProgressIndicatorCSSProperties,
      CircularProgressIndicatorCSSProperties,
      ListItemCSSProperties,
      ListButtonItemCSSProperties,
      ListLinkItemCSSProperties,
      SortableListCSSProperties,
      RadioCSSProperties,
      SelectCSSProperties,
      OptionCSSProperties,
      SideSheetCSSProperties,
      SliderCSSProperties,
      SwitchCSSProperties,
      TabsCSSProperties,
      TabCSSProperties,
      TabPanelCSSProperties,
      LinkTabsCSSProperties,
      LinkTabCSSProperties,
      TextFieldCSSProperties,
      DockedToolbarCSSProperties,
      FloatingToolbarCSSProperties,
      TooltipCSSProperties,
      RichTooltipCSSProperties,
      TopAppBarCSSProperties {}
}
