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
        };
    },
    computed: {
        isCheckAll: {
            get() {
                const { tableData, tableChecked } = this;
                let ids = ['id', 'userId', 'orderId', 'childMenuId'];

                let status = !tableData.length
                    ? true
                    : tableData
                          .map((item) => {
                              let idname = ids
                                  .map((el) => (item.hasOwnProperty(el) ? el : ''))
                                  .filter((item) => item !== '')
                                  .join('');
                              return tableChecked.includes(item[idname]).toString();
                          })
                          .includes('false');
                return !status;
            },
            set(val) {
                if (val) {
                    let ids = ['id', 'userId', 'orderId', 'childMenuId'];
                    this.tableData.map((item) => {
                        let idname = ids
                            .map((el) => (item.hasOwnProperty(el) ? el : ''))
                            .filter((item) => item !== '')
                            .join('');
                        if (!this.tableChecked.some((e) => item[idname] === e)) {
                            this.tableChecked.push(item[idname]);
                        }
                    });
                }
            }
        }
    },
    methods: {
        checkAllChange(val) {
            //取消全选的时候清除tableChecked
            if (!val) {
                this.tableChecked = [];
            }
        }
    }
};
