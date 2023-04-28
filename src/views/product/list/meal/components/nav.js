export const navOptions = [
  {
    id: 1,
    type: 'baseInfo',
    label: '基础信息'
  },
  {
    id: 2,
    type: 'priceTax',
    label: '价格&税'
  },
  {
    id: 3,
    type: 'charging',
    label: '口味加料库'
  },
  {
    id: 4,
    type: 'channel',
    label: '点餐渠道'
  },
  {
    id: 5,
    type: 'advance',
    label: '高级配置',
    children: [
      {
        type: 'inventory',
        label: '库存'
      },
      {
        type: 'barCode',
        label: '条形码'
      },
      {
        type: 'shortcutKey',
        label: '快捷键'
      },
      {
        type: 'discount',
        label: '打折'
      },
      {
        type: 'salesClassification',
        label: '销售分类'
      },
      {
        type: 'printSetting',
        label: '打印设置'
      }
    ]
  }
]
