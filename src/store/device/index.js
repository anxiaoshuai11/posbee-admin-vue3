
export default {
  namespaced: true,
  state: {
    //设备类型
    deviceTypeOption: [
      //POS
      {label: 'POS', value: 2},
      //便携POS
      {label: '便携POS', value: 1}
    ],
    userStatusOptions: [
      //所有状态
      {label: '所有状态', value: ''},
      //未配对
      {label: '未配对', value: 0},
      //已配对
      {label: '已配对', value: 1},
    ],
    systemTypeOption: [
      //IOS设备
      {label: 'IOS设备', value: 'ios'},
      //安卓设备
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
