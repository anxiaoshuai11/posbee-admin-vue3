<template>
    <div class="flex-row justify-content-between align-items-center">
        <!--开始日期 / 结束日期-->
        <el-date-picker
            v-model="dateValue"
            type="datetimerange"
            align="right"
            ref="datePicker"
            class="flex-fill mr-24 mr-sm-12 mr-md-12 mr-lg-24"
            :start-placeholder="$t('startDate')"
            :end-placeholder="$t('endDate')"
            format="yyyy-MM-dd hh:mm:ss A"
            :default-time="['00:00:00', '23:59:59']"
        />
        <v-select v-model="shortcutValue" label="label" class="w-136 flex-shrink-0 flex-grow-0" :options="options" :clearable="false" />
    </div>
</template>

<script>
import {getDateTimeZone} from '@/utils/time'
export default {
    props: {
        datePicker: Array,
        shortcuts: Array,
    },
    data() {
        return {
            dateWatch: true,
            shortcutWatch: true,
            dateValue: this.datePicker,
            options: this.shortcuts,
            shortcutValue: this.shortcuts[0],
        }
    },
    watch: {
        shortcutValue(newVal){
            console.log("=newVal===", newVal)
            if(this.dateWatch){
                this.shortcutWatch=false
                this.dateValue=newVal.time
                this.$emit("update:date-picker",newVal.time)
                if(newVal.value==='diy'){
                    //确保值更新后在聚焦
                    setTimeout(()=>{
                        this.$refs.datePicker.focus()
                    },500)
                }
                // 联动时防止进行二次更新
                setTimeout(()=>{
                    this.shortcutWatch=true
                },500)
            }
        },
        dateValue(newVal){
            if (this.shortcutWatch){
                this.dateWatch=false
                let isDiy=true
                if(newVal){
                    this.shortcuts.forEach((item)=>{
                        if(item.time.length>0 && item.time[0].getTime() - newVal[0].getTime()===0 && item.time[1].getTime() - newVal[1].getTime()===999){
                            this.shortcutValue={ label: item.label }
                            isDiy=false
                        }
                    })
                }
                if(isDiy) this.shortcutValue={ label: this.$t('diy') }
                this.$emit("update:date-picker",newVal)
                // 联动时防止进行二次更新
                setTimeout(()=>{
                    this.dateWatch=true
                },500)
            }
        }
    },
    methods:{
        setDataValue(val){
            this.dateValue=val
        },
        setShortcutValue(val) {
            this.shortcutValue=val
        }
    }
}
</script>

<style scoped lang="scss">

</style>
