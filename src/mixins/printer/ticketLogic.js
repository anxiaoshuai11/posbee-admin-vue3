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
            selectLandId: null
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
        diy_id() {
            let obj = this.ticketLanguage.find(item => item.code === 'diy')
            return obj ? obj.id : 0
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
            let list = []
            this.selectLanguageList.map(item => {
                if(item.code === 'diy' && list.some(val => val.code === 'en')) {
                    return
                }else {
                    list.push({
                        ...item,
                        name: item.code === 'zh_hans' ? '大份' :  'Large'
                    })
                }
            })
            return list
        },
        //当默认语言是自定义并且选择英语
        defDiyAndSelectEn() {
            return this.defaultLangId === this.diy_id && this.selectLandId === this.en_id ? this.en_id : this.defaultLangId
        },
        //当默认语言是自定义需要选择英语或者自定义都可以进行改变
        defDiyAndSelectEnOrDiy() {
            return this.defaultLangId === this.diy_id && (this.selectLandId === this.diy_id || this.selectLandId === this.en_id) ? this.selectLandId : this.en_id
        }
    },
    mounted() {
        //全局挂载修改小票配置的方法
        this.$bus.$on('updateTicketConfig', (type, config) => {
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
                    if(key !== 'other') {
                        if(!this.ticketConfig[key][`slider_${item.id}`]) {
                            this.ticketConfig[key][`slider_${item.id}`] = 50
                        }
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
                    }else if(['meal', 'expense', 'footer', 'pay'].includes(key)) {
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
            const {language} = this
            this.selectLandId = language.id
            //需要处理多语言的模块
            let langKeyList = ['order', 'meal', 'expense', 'footer', 'pay']
            this.curPart = this.ticketConfig[type]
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
            //需要处理多语言的模块
            let langKeyList = ['merchant', 'order', 'meal', 'expense', 'footer', 'pay']
            let changeVal = Number(((Number(val - 50) / 100) + 1).toFixed(2))
            this.ticketConfig[curPart.type][`slider_${language.id}`] = val

            if (language?.code === 'all') {
                if(curPart.size_1_0) {
                    this.ticketConfig[curPart.type].size_1_0 = curPart.default_size_1_0 * changeVal
                }
                if(curPart.size_2_0) {
                    this.ticketConfig[curPart.type].size_2_0 = curPart.default_size_2_0 * changeVal
                }
                if(!langKeyList.includes(curPart.type)) {
                    return
                }
                this.selectLanguageList.map(item => {
                    this.ticketConfig[curPart.type][`size_1_${item.id}`] = curPart[`default_size_1_${item.id}`] * changeVal
                    this.ticketConfig[curPart.type][`size_2_${item.id}`] = curPart[`default_size_2_${item.id}`] * changeVal
                })
            }else {
                if(!langKeyList.includes(curPart.type)) {
                    return
                }
                if(curPart.size_1_0) {
                    this.ticketConfig[curPart.type][`size_1_${language.id}`] = curPart[`default_size_1_${language.id}`] * changeVal
                }
                if(curPart.size_2_0) {
                    this.ticketConfig[curPart.type][`size_2_${language.id}`] = curPart[`default_size_2_${language.id}`] * changeVal
                }
            }
        },
    }
}
