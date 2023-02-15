
export default {
  namespaced: true,
  state: {
    //设备类型
    deviceTypeOption: [
      {label: 'POS', value: 2},
      {label: '便携POS', value: 1}
    ],
    userStatusOptions: [
      {label: '所有状态', value: ''},
      {label: '未配对', value: 0},
      {label: '已配对', value: 1},
    ],
    systemTypeOption: [
      {label: 'IOS设备', value: 'ios'},
      {label: '安卓设备', value: 'android'},
    ]
  },
  getters: {},
  mutations: {
    // SET_DEVICE_TYPE_OPTION(state, deviceTypeOption) {
    //   state.deviceTypeOption = deviceTypeOption
    // },
  },
  actions: {

  },
}
