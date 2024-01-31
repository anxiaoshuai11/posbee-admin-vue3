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
            defaultLangId: null,
            defaultLangCode: null,
            //记录当前字号的中心点
            sliderBase: 50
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
        },
        //英语
        en_id() {
            let obj = this.ticketLanguage.find(item => item.code === 'en')
            return obj ? obj.id : 0
        },
        zh_hans_id() {
            let obj = this.ticketLanguage.find(item => item.code === 'zh_hans')
            return obj ? obj.id : 0
        },
        expense_diy_id() {
            let obj = this.ticketLanguage.find(item => item.code === 'diy')
            return this.en_id ? this.en_id : (obj ? obj.id : 0)
        },
        english() {
            let obj = this.selectLanguageList.find(item => item.code === 'en')
            return Boolean(obj)
        },
        zhHans() {
            let obj = this.selectLanguageList.find(item => item.code === 'zh_hans')
            return Boolean(obj)
        },
        diy() {
            let obj = this.selectLanguageList.find(item => item.code === 'diy')
            return Boolean(obj)
        },
        selectLanguageList() {
            //过滤掉全部语言
            return this.ticketLanguage.filter(item => item.id !== 0)
        },
        //自定义语言的列表（包括英文）
        enDiyLanguageList() {
            return this.ticketLanguage.filter(item => ['diy', 'en'].includes(item.code))
        },
        mealNameList() {
            return this.selectLanguageList.map(item => {
                return {
                    ...item,
                    mealName: item.code === 'zh_hans' ? '热白巧克力摩卡' : 'Hot Chocolate Mocha'
                }
            })
        },
        soyMilkList() {
            return this.selectLanguageList.map(item => {
                return {
                    ...item,
                    specName: item.code === 'zh_hans' ? '豆浆' :  'soy milk'
                }
            })
        },
        coffeeJelly() {
            return this.selectLanguageList.map(item => {
                return {
                    ...item,
                    specName: item.code === 'zh_hans' ? '咖啡冻' :  'coffee jelly'
                }
            })
        },
        mealSpecification() {
            return this.selectLanguageList.map(item => {
                return {
                    ...item,
                    specName: item.code === 'zh_hans' ? '大份' : 'Large'
                }
            })
        }
    },
    mounted() {
        //全局挂载修改小票配置的方法
        this.$bus.$on('updateTicketConfig', (type, config) => {
            for (let key in config) {
                this.$set(this.ticketConfig[type], key, config[key])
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
            return `font-size: ${Number(val).toFixed(2)}px;`
        },
        activeFun(val) {
            return val.type === this.curPart?.type ? 'part-active' : ''
        },
        updateTicketLanguage(val) {
            if(!val.length) {
                return
            }

            let list = val.map(item => {
                //将zh-hans转为zh_hans
                item.code = item.code.replaceAll('-', '_')
                return item
            })
            this.defaultLangId = val[0]?.id
            this.defaultLangCode = val[0].code
            this.ticketLanguage = [{
                id: 0,
                code: 'all',
                name: this.$t('allLang')
            }, ...list]
            this.language = this.ticketLanguage[0]

            this.setLangSizeFun()
        },
        setLangSizeFun() {
            for (let key in this.ticketConfig) {
                //往配置中插入对应语言的slider初始值

                this.selectLanguageList.map(item => {
                    if(key !== 'other' && !this.ticketConfig[key][`slider_${item.id}`]) {
                        this.ticketConfig[key][`slider_${item.id}`] = 50
                    }
                    //初始化语言对应的字号
                    if(key === 'order') {
                        if(!this.ticketConfig[key][`size_1_${item.id}`]) {
                            this.ticketConfig[key][`size_1_${item.id}`] = 16
                        }
                        if(!this.ticketConfig[key][`size_2_${item.id}`]) {
                            this.ticketConfig[key][`size_2_${item.id}`] = 28
                        }
                        if(!this.ticketConfig[key][`default_size_1_${item.id}`]) {
                            this.ticketConfig[key][`default_size_1_${item.id}`] = 16
                        }
                        if(!this.ticketConfig[key][`default_size_2_${item.id}`]) {
                            this.ticketConfig[key][`default_size_2_${item.id}`] = 28
                        }
                    }else if(key === 'expense' && ['diy', 'en'].includes(item.code)) {
                        //英文的字号等于diy的字号
                        let langCode = item.code === 'en' ? 'diy' : 'en'
                        let obj = this.selectLanguageList.find(diy => diy.code === langCode)

                        if(!this.ticketConfig[key][`size_1_${item.id}`]) {
                            this.ticketConfig[key][`size_1_${item.id}`] = obj ? this.ticketConfig[key][`size_1_${obj.id}`] : 16
                        }
                        if(!this.ticketConfig[key][`size_2_${item.id}`]) {
                            this.ticketConfig[key][`size_2_${item.id}`] = obj ? this.ticketConfig[key][`size_2_${obj.id}`] : 20
                        }
                        if(!this.ticketConfig[key][`default_size_1_${item.id}`]) {
                            this.ticketConfig[key][`default_size_1_${item.id}`] = obj ? this.ticketConfig[key][`default_size_1_${obj.id}`] : 16
                        }
                        if(!this.ticketConfig[key][`default_size_2_${item.id}`]) {
                            this.ticketConfig[key][`default_size_2_${item.id}`] = obj ? this.ticketConfig[key][`default_size_2_${obj.id}`] : 20
                        }
                        if(obj) {
                            let diySize = this.ticketConfig[key][`slider_${obj.id}`]
                            this.ticketConfig[key][`slider_${item.id}`] = diySize || 50
                        }
                    }else if(['meal','expense', 'footer', 'pay'].includes(key)) {
                        if(!this.ticketConfig[key][`size_1_${item.id}`]) {
                            this.ticketConfig[key][`size_1_${item.id}`] = 16
                        }
                        if(!this.ticketConfig[key][`size_2_${item.id}`]) {
                            this.ticketConfig[key][`size_2_${item.id}`] = 20
                        }
                        if(!this.ticketConfig[key][`default_size_1_${item.id}`]) {
                            this.ticketConfig[key][`default_size_1_${item.id}`] = 16
                        }
                        if(!this.ticketConfig[key][`default_size_2_${item.id}`]) {
                            this.ticketConfig[key][`default_size_2_${item.id}`] = 20
                        }
                    }
                })
            }
        },
        langSelectFun(val) {
            if(!this.curPart) {
                return
            }
            //切换语言时初始化配置（重置多语言的_defalut相关字段的值）
            this.selectPartFun(this.curPart.type)
            this.sliderValue = this.curPart[`slider_${val.id}`]
        },
        selectPartFun(type) {
            //选中餐品中的单品备注
            const {language} = this
            if(type === 'meal.note') {
                if(language?.code === 'all') {
                    this.ticketConfig.meal.default_note_size = this.ticketConfig.meal.note_size
                    this.sliderBase = this.sliderValue = this.ticketConfig.meal[`slider_note_0`]
                }
                this.curPart = {
                    ...this.ticketConfig.meal,
                    type
                }
                return
            }

            //需要处理多语言的模块
            let langKeyList = ['order', 'meal', 'expense', 'footer', 'pay']
            this.curPart = this.ticketConfig[type]
            this.sliderBase = this.curPart[`slider_${language.id}`]
            this.sliderValue =  this.curPart[`slider_${language.id}`]
            if(!langKeyList.includes(type)) {
               return
            }
            //给default_size_赋值，成为缩放的基础值
            if(language?.code === 'all') {
                this.ticketLanguage.map(item => {
                    if(this.curPart.size_1_0) {
                        this.ticketConfig[type][`default_size_1_${item.id}`] = this.curPart[`size_1_${item.id}`]
                    }
                    if(this.curPart.size_2_0) {
                        this.ticketConfig[type][`default_size_2_${item.id}`] = this.curPart[`size_2_${item.id}`]
                    }
                })
                if(this.curPart.note_size) {
                    this.ticketConfig.meal.default_note_size = this.curPart.note_size
                }
            }else {
                if(this.curPart.size_1_0) {
                    this.ticketConfig[type][`default_size_1_${language.id}`] = this.curPart[`size_1_${language.id}`]
                }
                if(this.curPart.size_2_0) {
                    this.ticketConfig[type][`default_size_2_${language.id}`] = this.curPart[`size_2_${language.id}`]
                }
            }
        },
        sliderChangeFun(val) {
            const {curPart, language} = this
            if (!curPart) {
                return
            }
            let changeVal = Number(((Number(val - this.sliderBase) / 100) + 1).toFixed(2))
            if(curPart.type === 'meal.note') {
               this.changeMealNoteSizeFun(val, changeVal)
                return
            }
            //需要处理多语言的模块
            let langKeyList = ['merchant', 'order', 'meal', 'expense', 'footer', 'pay']
            //积分抵现部分diy===en
            if(curPart.type === 'expense' && ['diy', 'en'].includes(language.code)) {
                this.enDiyLanguageList.map(item => {
                    this.ticketConfig[curPart.type][`slider_${item.id}`] = val
                })
            }else {
                this.ticketConfig[curPart.type][`slider_${language.id}`] = val
            }

            if (language?.code === 'all') {
                if(curPart.size_1_0) {
                    this.ticketConfig[curPart.type].size_1_0 = curPart.default_size_1_0 * changeVal
                }
                if(curPart.size_2_0) {
                    this.ticketConfig[curPart.type].size_2_0 = curPart.default_size_2_0 * changeVal
                }
                if(curPart.note_size) {
                    this.ticketConfig.meal.note_size = curPart.default_note_size * changeVal
                }
                if(!langKeyList.includes(curPart.type)) {
                    return
                }
                this.selectLanguageList.map(item => {
                    this.ticketConfig[curPart.type][`size_1_${item.id}`] = curPart[`default_size_1_${item.id}`] * changeVal
                    this.ticketConfig[curPart.type][`size_2_${item.id}`] = curPart[`default_size_2_${item.id}`] * changeVal
                    if(curPart.note_size) {
                        this.ticketConfig.meal.note_size = curPart.default_note_size * changeVal
                    }
                })
            }else {
                if(!langKeyList.includes(curPart.type)) {
                    return
                }
                //diy===en
                if(curPart.type === 'expense' && ['diy', 'en'].includes(language.code)) {
                    this.enDiyLanguageList.map(item => {
                        if(curPart.size_1_0) {
                            let s_result_1 = curPart[`default_size_1_${item.id}`] * changeVal
                            this.ticketConfig[curPart.type][`size_1_${item.id}`] = s_result_1
                            if(item.id !== this.expense_diy_id) {
                                this.ticketConfig[curPart.type][`size_1_${this.expense_diy_id}`] = s_result_1
                            }
                        }
                        if(curPart.size_2_0) {
                            let s_result_2 = curPart[`default_size_2_${item.id}`] * changeVal
                            this.ticketConfig[curPart.type][`size_2_${item.id}`] = s_result_2
                            if(item.id !== this.expense_diy_id) {
                                this.ticketConfig[curPart.type][`size_2_${this.expense_diy_id}`] = s_result_2
                            }
                        }
                    })
                }else {
                    if(curPart.size_1_0) {
                        this.ticketConfig[curPart.type][`size_1_${language.id}`] = curPart[`default_size_1_${language.id}`] * changeVal
                    }
                    if(curPart.size_2_0) {
                        this.ticketConfig[curPart.type][`size_2_${language.id}`] = curPart[`default_size_2_${language.id}`] * changeVal
                    }
                }
            }
        },
        changeMealNoteSizeFun(val, changeVal) {
            if(this.language?.code === 'all') {
                this.ticketConfig.meal.slider_note_0 = val
                this.ticketConfig.meal.note_size =  this.curPart.default_note_size * changeVal
            }
        }
    }
}
