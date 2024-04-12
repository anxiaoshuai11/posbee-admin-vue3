<template>
    <div class="picker d-flex align-items-center">
        <div class="numInputWrp">
            <input
                    v-model="hour"
                    type="tel"
                    step="5"
                    min="0"
                    max="59"
                    maxlength="2"
                    tabindex="-1"
                    @blur="inputBlur"
                    onclick="select()"
                    onkeyup="value = value.replace(/[^\d]/g, '')"
                    aria-label="Hour"/>
            <div class="arrowWrp">
                <div class="up" @click.stop="hourUp">
                    <div class="up-icon"></div>
                </div>
                <div class="down" @click.stop="hourDown">
                    <div class="down-icon"></div>
                </div>
            </div>
        </div>
        <div class="separator">:</div>
        <div class="numInputWrp">
            <input
                    v-model="minute"
                    type="tel"
                    step="5"
                    min="0"
                    max="59"
                    maxlength="2"
                    tabindex="-1"
                    @blur="inputBlur"
                    onclick="select()"
                    onkeyup="value = value.replace(/[^\d]/g, '')"
                    aria-label="Minute"/>
            <div class="arrowWrp">
                <div class="up" @click.stop="minuteUp">
                    <div class="up-icon"></div>
                </div>
                <div class="down" @click.stop="minuteDown">
                    <div class="down-icon"></div>
                </div>
            </div>
        </div>
        <div class="ampmWrp d-flex align-items-center justify-content-center" @click.stop="toggleAMPM">
            <span>{{ampm}}</span>
        </div>
    </div>
</template>

<script>
    import {noZoneDateFormate, formatAMPM} from '@/utils/time'

    export default {
        name: 'timePicker',
        props: {
            value: {
                type: String,
                default: ''
            }
        },
        data() {
            return {
                hour: '11',
                minute: '00',
                ampm: 'AM',
                minuteStep: 5,
            }
        },
        watch: {
            value: {
                handler(newVal) {
                    // 将输入字符串转换为 Date 对象
                    let time = new Date(`2022/12/12 ${newVal}`)

                    // 从 Date 对象中提取小时和分钟
                    let hours = time.getHours()
                    let minutes = time.getMinutes()

                    // 将小时转换为12小时制，并记录是上午还是下午
                    this.ampm = hours >= 12 ? 'PM' : 'AM'
                    hours = hours % 12
                    hours = hours ? hours : 12 // 将0转换为12

                    // 在小时数和分钟数小于10时，在前面添加0
                    this.hour = ("0" + hours).slice(-2)
                    this.minute = ("0" + minutes).slice(-2)
                },
                immediate: true
            }
        },
        methods: {
            // checkOnlyInputInteger(row,index,type){
            //   const t = row[index].charAt(0);
            //   if(t =='0' && !type) row[index] = row[index].substr(1,row[index].length);
            //   row[index] =  row[index].replace(/[^0-9]/g,'');
            // }
            toggleAMPM() {
                this.ampm = this.ampm === 'AM' ? 'PM' : 'AM'
                this.dateChange()
            },
            hourUp() {
                if (Number(this.hour) === 12) {
                    this.hour = '01'
                    return
                }
                let hour = String(Number(this.hour) + 1)
                this.hour = hour.length === 2 ? hour : `0${hour}`
                this.dateChange()
            },
            hourDown() {
                if (Number(this.hour) === 1) {
                    this.hour = '12'
                    return
                }
                let hour = String(Number(this.hour) - 1)
                this.hour = hour.length === 2 ? hour : `0${hour}`
                this.dateChange()
            },
            minuteUp() {
                if (Number(this.minute) === 55) {
                    this.minute = '00'
                    return
                }
                let minute = String(Number(this.minute) + this.minuteStep)
                this.minute = minute.length === 2 ? minute : `0${minute}`
                this.dateChange()
            },
            minuteDown() {
                if (Number(this.minute) === 0) {
                    this.minute = '55'
                    return
                }
                let minute = String(Number(this.minute) - this.minuteStep)
                this.minute = minute.length === 2 ? minute : `0${minute}`
                this.dateChange()
            },
            inputBlur() {
                let hourStr = String(this.hour)
                let minuteStr = String(this.minute)
                if (hourStr.length === 1) {
                    this.hour = `0${this.hour}`
                }
                if (hourStr.length === 0 || Number(this.hour) > 12 ||Number(this.hour) === 0) {
                    this.hour = `12`
                }
                if (minuteStr.length === 1) {
                    this.minute = `0${this.minute}`
                }
                if (minuteStr.length === 0 || Number(this.minute) > 59) {
                    this.minute = `00`
                }
                this.dateChange()
            },
            dateChange() {
                //date = "2022/12/12  8:45 PM" 或者 "1/1/2013 8:45 PM"
                let date = new Date(`2022/12/12 ${this.hour}:${this.minute} ${this.ampm}`);
                this.$emit('input', noZoneDateFormate(date, 'hh:mm'))
            }
        }
    }

</script>

<style lang="scss" scoped>
    $hover-bg: rgba(0, 0, 0, 0.05);
    .picker {
        /*width: 200px;*/
        height: 42px;
        border-radius: 0.5rem;
        background-color: #fff;
        border: 1px solid #333;

        .numInputWrp {
            width: 40%;
            height: 100%;
            position: relative;

            &:hover .arrowWrp {
                display: block;
            }

            &:hover {
                background-color: $hover-bg;
            }
        }

        input {
            width: 100%;
            height: inherit;
            line-height: inherit;
            border: none;
            outline: none;
            background: none;
            text-align: center;
            caret-color: #6e6b7b;
            box-shadow: none;
            appearance: textfield;
        }

        .separator {
            height: 100%;
            color: #393939;
            font-weight: bold;
            display: flex;
            align-items: center;
        }

        .arrowUp:after {
            border-left: 4px solid transparent;
            border-right: 4px solid transparent;
        }

        .ampmWrp {
            width: 4rem;
            height: 100%;
            cursor: pointer;
            border-left: 1px solid #d8d6de;

            span {
                color: #393939;
                user-select: none;
                -moz-user-select: none;
                -webkit-user-select: none;
                -ms-user-select: none;
            }

            &:hover {
                background-color: $hover-bg;
            }
        }
    }

    .picker input:focus .numInput {
        border: none;
    }

    .arrowWrp {
        width: 1rem;
        height: 40px;
        position: absolute;
        top: 0;
        right: 0;
        border-left: 1px solid rgba(57, 57, 57, 0.15);
        border-right: 1px solid rgba(57, 57, 57, 0.15);
        display: none;
        z-index: 50;

        div {
            width: 100%;
            height: 50%;
            cursor: pointer;
            display: flex;
            justify-content: center;
            align-content: center;
        }

        div:hover {
            background-color: rgba(0, 0, 0, 0.1);
        }

        .up {
            width: 100%;
            height: 50%;
            border-bottom: 1px solid rgba(57, 57, 57, 0.15);
            display: flex;
            justify-content: center;
            align-content: center;

            &-icon {
                display: block;
                content: '';
                width: 0;
                height: 0;
                border-left: 4px solid transparent;
                border-right: 4px solid transparent;
                border-bottom: 4px solid rgba(57, 57, 57, 0.6);
                margin: auto;
            }
        }

        .down {
            width: 100%;
            height: 50%;

            &-icon {
                display: block;
                content: '';
                width: 0;
                height: 0;
                border-left: 4px solid transparent;
                border-right: 4px solid transparent;
                border-top: 4px solid rgba(57, 57, 57, 0.6);
                margin: auto;
            }
        }
    }
</style>
