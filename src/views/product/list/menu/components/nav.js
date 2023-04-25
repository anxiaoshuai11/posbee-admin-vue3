export const navOptions = [
  {
    id: 1,
    type: 'base',
    label: '基础信息'
  },
  {
    id: 2,
    type: 'price',
    label: '价格&税'
  },
  {
    id: 3,
    type: 'taste',
    label: '口味加料库'
  },
  {
    id: 4,
    type: 'price1',
    label: '点餐渠道'
  },
  {
    id: 5,
    type: 'price2',
    label: '高级配置',
    children: [
      {
        type: 'price3',
        label: '库存'
      },
      {
        type: 'price4',
        label: '条形码'
      },
      {
        type: 'price5',
        label: '快捷键'
      },
      {
        type: 'price6',
        label: '打折'
      },
      {
        type: 'price7',
        label: '销售分类'
      },
      {
        type: 'price9',
        label: '打印设置'
      }
    ]
  }
]
