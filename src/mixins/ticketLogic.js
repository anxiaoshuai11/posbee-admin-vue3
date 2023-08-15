/**
*@author: Jarvan
*@date: 2023-08-02 19:14:53
*@description: 小票的逻辑
*@param:
*/
export const ticketLogic = {
    data() {
        return {
            //默认语言
            defaultLang: 'en'
        }
    },
    computed: {
        merchant() {
            return this.ticketConfig.merchant
        },
        order() {
            return this.ticketConfig.order
        },
        user() {
            return this.ticketConfig.user
        },
        meal() {
            return this.ticketConfig.meal
        },
        note() {
            return this.ticketConfig.note
        },
        expense() {
            return this.ticketConfig.expense
        },
        pay() {
            return this.ticketConfig.pay
        },
        footer() {
            return this.ticketConfig.footer
        }
    },
    mounted() {
        //全局挂载修改小票配置的方法
        this.$bus.$on('updateTicketConfig', (type, config) => {
            if(type === 'expense') {
                console.log("===res",config)
            }
            for (let key in config) {
                this.ticketConfig[type][key] = config[key]
            }
        })
        //挂载修改语言的方法
        this.$bus.$on('updateTicketLanguage', this.updateTicketLanguage)
    },
    beforeDestroy() {
        this.$bus.$off('updateTicketConfig')
        this.$bus.$off('updateTicketLanguage')
    },
    methods: {
        setFontSize(val) {
            let size = Number(val).toFixed(2)
            return `font-size: ${size}px;`
        },
        activeFun(val) {
            if (val.type === this.curPart?.type) {
                return 'part-active'
            }
            return ''
        },
        updateTicketLanguage(val) {
            if(!val.length) {
                return
            }
            let list = val.map(item => {
                //将zh-hans转为zh_hans
                item.code = item.code.replaceAll('-', '_')
                item.tCode = item.code
                //除了中文和英文，其他都默认显示英文
                if (['en', 'zh_hans'].includes(item.tCode)) {
                    return item
                }
                item.tCode = 'en'
                return item
            })
            this.defaultLang = val[0]?.tCode
            this.ticketLanguage = [{
                id: null,
                code: 'all',
                tCode: 'all',
                name: '全部语言'
            }, ...list]
            this.language = this.ticketLanguage[0]
            for (let key in this.ticketConfig) {
                //往配置中插入对应语言的slider初始值
                this.ticketLanguage.map(item => {
                    this.ticketConfig[key][`${item.code}_slider`] = 50
                    // this.ticketConfig[key].zh_hans_slider = 50
                    // this.ticketConfig[key].en_slider = 50
                })
            }
        },
        langSelectFun(val) {
            if(!this.curPart) {
                return
            }
            //切换语言时初始化配置（重置多语言的_defalut相关字段的值）
            this.selectPartFun(this.curPart.type)
            if(val.tCode === 'all') {
                this.sliderValue = this.curPart.all_slider
            }else if(val.tCode === 'zh_hans') {
                this.sliderValue = this.curPart.zh_hans_slider
            }else if(val.tCode === 'en') {
                console.log("==val==", val)
                this.sliderValue = this.curPart.en_slider
            }
        },
        selectPartFun(type) {
            const {language} = this
            this.curPart = this.ticketConfig[type]
            this.sliderValue = language?.code === 'all' ? this.curPart.all_slider : this.curPart[`${language.code}_slider`]
            if(type === 'order') {
                //将当前字体的大小根据语言赋值给不同字段默认值
                if(language?.code === 'all') {
                    this.ticketConfig.order.default_size_1 = this.curPart.size_1
                    this.ticketConfig.order.default_size_2 = this.curPart.size_2

                    this.ticketConfig.order.zh_hans_default_size_1 = this.curPart.zh_hans_size_1
                    this.ticketConfig.order.zh_hans_default_size_2 = this.curPart.zh_hans_size_2

                    this.ticketConfig.order.en_default_size_1 = this.curPart.en_size_1
                    this.ticketConfig.order.en_default_size_2 = this.curPart.en_size_2

                }else if(language?.code === 'zh_hans') {
                    this.ticketConfig.order.zh_hans_default_size_1 = this.curPart.zh_hans_size_1
                    this.ticketConfig.order.zh_hans_default_size_2 = this.curPart.zh_hans_size_2
                }else {
                    //除了中文以外其他默认使用英文
                    this.ticketConfig.order.en_default_size_1 = this.curPart.en_size_1
                    this.ticketConfig.order.en_default_size_2 = this.curPart.en_size_2
                }
            }else if (type === 'meal') {
                //将当前字体的大小根据语言赋值给不同字段默认值
                if(language?.code === 'all') {
                    this.ticketConfig.meal.default_size_1 = this.curPart.size_1
                    this.ticketConfig.meal.default_size_2 = this.curPart.size_2

                    this.ticketConfig.meal.zh_hans_default_size_1 = this.curPart.zh_hans_size_1
                    this.ticketConfig.meal.zh_hans_default_size_2 = this.curPart.zh_hans_size_2

                    this.ticketConfig.meal.en_default_size_1 = this.curPart.en_size_1
                    this.ticketConfig.meal.en_default_size_2 = this.curPart.en_size_2

                }else if(language?.code === 'zh_hans') {
                    this.ticketConfig.meal.zh_hans_default_size_1 = this.curPart.zh_hans_size_1
                    this.ticketConfig.meal.zh_hans_default_size_2 = this.curPart.zh_hans_size_2
                }else {
                    //除了中文以外其他默认使用英文
                    this.ticketConfig.meal.en_default_size_1 = this.curPart.en_size_1
                    this.ticketConfig.meal.en_default_size_2 = this.curPart.en_size_2
                }
            }else if(type === 'expense') {
                //将当前字体的大小根据语言赋值给不同字段默认值
                if(language?.code === 'all') {
                    this.ticketConfig[type].zh_hans_default_size_1 = this.curPart.zh_hans_size_1
                    this.ticketConfig[type].zh_hans_default_size_2 = this.curPart.zh_hans_size_2

                    this.ticketConfig[type].en_default_size_1 = this.curPart.en_size_1
                    this.ticketConfig[type].en_default_size_2 = this.curPart.en_size_2

                    this.ticketConfig[type].default_size_1 = this.curPart.size_1
                    this.ticketConfig[type].default_size_2 = this.curPart.size_2

                }else if(language?.code === 'zh_hans') {
                    this.ticketConfig[type].zh_hans_default_size_1 = this.curPart.zh_hans_size_1
                    this.ticketConfig[type].zh_hans_default_size_2 = this.curPart.zh_hans_size_2
                }else {
                    //除了中文以外其他默认使用英文
                    this.ticketConfig[type].en_default_size_1 = this.curPart.en_size_1
                    this.ticketConfig[type].en_default_size_2 = this.curPart.en_size_2
                }
            }
        },
        sliderChangeFun(val) {
            const {curPart} = this
            if (!curPart) {
                return
            }
            const {language} = this
            let changeVal = Number(((Number(val - 50) / 100) + 1).toFixed(2))
            //如门店信息、客户信息、单号、时间、餐品数量、金额、备注内容等，没有指定语言且商家无法配置多语言的，这些字段统一只有语言选择全部的时候才能进行放大缩小
            if (language?.tCode === 'all') {
                this.ticketConfig[curPart.type].all_slider = val

                if (curPart.type === 'merchant') {
                    this.ticketConfig.merchant.size_1 = curPart.default_size_1 * changeVal
                    this.ticketConfig.merchant.size_2 = curPart.default_size_2 * changeVal

                } else if (curPart.type === 'order') {
                    this.ticketConfig.order.size_1 = curPart.default_size_1 * changeVal
                    this.ticketConfig.order.size_2 = curPart.default_size_2 * changeVal

                    this.ticketConfig.order.zh_hans_size_1 = curPart.zh_hans_default_size_1 * changeVal
                    this.ticketConfig.order.zh_hans_size_2 = curPart.zh_hans_default_size_2 * changeVal

                    this.ticketConfig.order.en_size_1 = curPart.en_default_size_1 * changeVal
                    this.ticketConfig.order.en_size_2 = curPart.en_default_size_2 * changeVal

                } else if (curPart.type === 'user') {

                    this.ticketConfig.user.size_1 = curPart.default_size_1 * changeVal

                } else if (curPart.type === 'meal') {
                    this.ticketConfig.meal.size_1 = curPart.default_size_1 * changeVal
                    this.ticketConfig.meal.size_2 = curPart.default_size_2 * changeVal

                    this.ticketConfig.meal.zh_hans_size_1 = curPart.zh_hans_default_size_1 * changeVal
                    this.ticketConfig.meal.zh_hans_size_2 = curPart.zh_hans_default_size_2 * changeVal

                    this.ticketConfig.meal.en_size_1 = curPart.en_default_size_1 * changeVal
                    this.ticketConfig.meal.en_size_2 = curPart.en_default_size_2 * changeVal

                }else if(curPart.type === 'note') {
                    this.ticketConfig.note.size_1 = curPart.default_size_1 * changeVal

                }else if(curPart.type === 'expense') {
                    this.ticketConfig.expense.zh_hans_size_1 = curPart.zh_hans_default_size_1 * changeVal
                    this.ticketConfig.expense.zh_hans_size_2 = curPart.zh_hans_default_size_2 * changeVal

                    this.ticketConfig.expense.en_size_1 = curPart.en_default_size_1 * changeVal
                    this.ticketConfig.expense.en_size_2 = curPart.en_default_size_2 * changeVal

                    this.ticketConfig.expense.size_1 = curPart.default_size_1 * changeVal
                    this.ticketConfig.expense.size_2 = curPart.default_size_2 * changeVal

                }else if(curPart.type === 'pay') {
                    this.ticketConfig.pay.size_1 = curPart.default_size_1 * changeVal
                    this.ticketConfig.pay.size_2 = curPart.default_size_2 * changeVal

                }else if(curPart.type === 'footer') {
                    this.ticketConfig.footer.size_1 = curPart.default_size_1 * changeVal
                    this.ticketConfig.footer.size_2 = curPart.default_size_2 * changeVal

                }
            }else if(language?.tCode === 'zh_hans') {
                this.ticketConfig[curPart.type].zh_hans_slider = val
                if(curPart.type === 'order') {
                    this.ticketConfig.order.zh_hans_size_1 = curPart.zh_hans_default_size_1 * changeVal
                    this.ticketConfig.order.zh_hans_size_2 = curPart.zh_hans_default_size_2 * changeVal

                }else if(curPart.type === 'meal') {
                    this.ticketConfig.meal.zh_hans_size_1 = curPart.zh_hans_default_size_1 * changeVal
                    this.ticketConfig.meal.zh_hans_size_2 = curPart.zh_hans_default_size_2 * changeVal

                }else if(curPart.type === 'expense') {
                    this.ticketConfig.expense.zh_hans_size_1 = curPart.zh_hans_default_size_1 * changeVal
                    this.ticketConfig.expense.zh_hans_size_2 = curPart.zh_hans_default_size_2 * changeVal
                }
            }else if(language.tCode === 'en') {
                this.ticketConfig[curPart.type].en_slider = val
                if(curPart.type === 'order') {

                    this.ticketConfig.order.en_size_1 = curPart.en_default_size_1 * changeVal
                    this.ticketConfig.order.en_size_2 = curPart.en_default_size_2 * changeVal

                }else if(curPart.type === 'meal') {
                    this.ticketConfig.meal.en_size_1 = curPart.en_default_size_1 * changeVal
                    this.ticketConfig.meal.en_size_2 = curPart.en_default_size_2 * changeVal

                }else if(curPart.type === 'expense') {
                    this.ticketConfig.expense.en_size_1 = curPart.en_default_size_1 * changeVal
                    this.ticketConfig.expense.en_size_2 = curPart.en_default_size_2 * changeVal
                }
            }
        },
    }
}
