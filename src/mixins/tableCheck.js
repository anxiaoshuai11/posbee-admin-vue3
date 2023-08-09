/**
 *@author: Jarvan
 *@date: 2023-05-09 11:48:18
 *@description: table列表的多选
 *@param:
 */
export const tableCheck = {
    data() {
        return {
            //tableData
            //tableChecked
            //是否选中返回当前item对象， 默认返回的是ids
            // isCheckedObj: true
        }
    },
    computed: {
        isCheckAll: {
            get() {
                const { tableData, tableChecked } = this
                let ids = ['id', 'userId', 'orderId', 'childMenuId']
                return tableData.filter(item => {
                    let idname = ids.map(el => item.hasOwnProperty(el) ? el : '').filter(item => item !== '').join('')
                    return tableChecked.some(id => item[idname] === id)
                }).length && tableChecked.length === tableData?.length
            },
            set(val) {
                if (val) {
                    this.tableChecked = this.tableData.map(item => {
                        return item.id ? item.id : item.userId ? item.userId : item.orderId ? item.orderId : item.childMenuId
                    })
                }
            }
        },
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
