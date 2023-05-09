/**
*@author: Jarvan
*@date: 2023-05-09 11:48:18
*@description: table列表的多选
*@param:
*/
export const tableChecked = {
  data() {
    return {
      //tableData
      //tableChecked
    }
  },
  computed: {
    isCheckAll: {
      get() {
        const {tableData, tableChecked} = this
        return tableData.length && tableChecked.length === tableData?.length
      },
      set(val) {
        if (val) {
          this.tableChecked = this.tableData.map(item => {
            return item.id
          })
        }
      }
    }
  },
  methods: {
    checkAllChange(val) {
      //取消全选的时候清除tableChecked
      if (!val) {
        this.tableChecked = []
      }
    },
  }
}
