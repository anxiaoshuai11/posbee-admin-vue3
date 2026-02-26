# CustomUpload 自定义上传组件

一个功能丰富的文件上传组件，支持图片和文件上传，提供拖拽上传、文件类型验证、大小限制、图片预览等功能。

## 功能特性

- ✅ 支持图片和文件上传
- ✅ 支持拖拽上传
- ✅ 支持单选和多选
- ✅ 文件类型限制（支持 MIME 类型和扩展名）
- ✅ 文件大小限制
- ✅ 图片预览（单选模式下）
- ✅ 自定义上传提示文案
- ✅ 自动识别上传类型（图片/文件）
- ✅ 悬停显示删除按钮
- ✅ 自定义错误信息处理

## 安装使用

```vue
<template>
  <CustomUpload
    :accept="'image/*'"
    :multiple="false"
    :maxSize="10"
    @upload="handleUpload"
    @clear="handleClear"
    @errorMessage="handleError"
  />
</template>

<script>
import CustomUpload from '@/components/CustomUpload/CustomUpload.vue'

export default {
  components: {
    CustomUpload
  },
  methods: {
    handleUpload({ files }) {
      console.log('上传的文件:', files)
    },
    handleClear() {
      console.log('已清除')
    },
    handleError(error) {
      console.log('错误信息:', error)
    }
  }
}
</script>
```

## Props

| 参数 | 说明 | 类型 | 默认值 | 必填 |
|------|------|------|--------|------|
| accept | 接受的文件类型，支持字符串（逗号分隔）或数组格式 | String / Array | `'image/*'` | 否 |
| multiple | 是否支持多选 | Boolean | `false` | 否 |
| maxSize | 文件大小限制（MB） | Number | `10` | 否 |
| uploadText | 上传框的文本（➕号下的提示文案），支持 HTML | String | `''` | 否 |
| showThumbnail | 是否显示缩略图（仅图片单选模式） | Boolean | `true` | 否 |
| loadingSize | Loading 动画的尺寸（px） | Number | `26` | 否 |

### accept 参数说明

`accept` 支持多种格式：

1. **字符串格式（逗号分隔）**：
   ```vue
   <CustomUpload :accept="'image/*,application/pdf'" />
   ```

2. **数组格式**：
   ```vue
   <CustomUpload :accept="['image/*', 'application/pdf']" />
   ```

3. **MIME 类型**：
    - `'image/*'` - 所有图片类型
    - `'image/jpeg'` - JPEG 图片
    - `'application/pdf'` - PDF 文件
    - `'application/vnd.ms-excel'` - Excel 文件

4. **扩展名**：
    - `'.jpg'` - JPG 文件
    - `'.pdf'` - PDF 文件
    - `'.xlsx'` - Excel 文件

## Slots

| 插槽名 | 说明 |
|--------|------|
| content | 自定义上传区域内容。使用后组件变为内联模式（`custom-upload-inline`），不再显示默认的加号与提示文案，仅包裹插槽内容，点击整块区域仍可触发选择文件。适合「按钮 + 上传」等内联场景。 |

```vue
<!-- 内联模式：自定义为按钮样式 -->
<CustomUpload :accept="'image/*'" @upload="handleUpload">
  <template #content>
    <b-button variant="primary">选择图片</b-button>
  </template>
</CustomUpload>
```

## Methods

通过 `ref` 可调用以下方法：

| 方法名 | 说明 | 参数 |
|--------|------|------|
| showUploadLoading | 控制组件内 Loading 的显示/隐藏 | `(val: boolean)` |
| triggerFileSelect | 主动触发文件选择（打开选择框） | - |

```vue
<template>
  <CustomUpload ref="uploadRef" @upload="handleUpload" />
</template>

<script>
export default {
  methods: {
    handleUpload({ files, showUploadLoading }) {
      showUploadLoading(true)
      this.uploadToServer(files).finally(() => {
        showUploadLoading(false)
      })
    },
    // 或通过 ref 外部控制 Loading
    someAction() {
      this.$refs.uploadRef.showUploadLoading(true)
      // ...
      this.$refs.uploadRef.showUploadLoading(false)
    }
  }
}
</script>
```

## Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| upload | 文件选择/验证通过时触发 | `payload` - `{ files, showUploadLoading }`，详见下方说明 |
| clear | 清除图片预览时触发 | - |
| errorMessage | 文件验证失败时触发（可选，用于自定义错误处理） | `error` - 错误对象 `{type: 'maxSize'|'fileType', value: any}` |

### upload 事件

回调参数为对象 `{ files, showUploadLoading }`：

- **files**：单选时为单个文件对象 `File`，多选时为文件数组 `File[]`
- **showUploadLoading**：方法 `(val: boolean) => void`，用于控制组件内 Loading 显示/隐藏（如上传请求开始时设为 `true`，结束时设为 `false`）

```vue
<CustomUpload @upload="handleUpload" />

<script>
export default {
  methods: {
    handleUpload({ files, showUploadLoading }) {
      if (Array.isArray(files)) {
        console.log('多选模式，文件数量:', files.length)
      } else {
        console.log('单选模式，文件名:', files.name)
      }
      // 上传过程中显示 Loading
      showUploadLoading(true)
      this.uploadToServer(files).finally(() => showUploadLoading(false))
    }
  }
}
</script>
```

### errorMessage 事件

当文件验证失败时，如果监听了 `errorMessage` 事件，组件会触发该事件而不是显示默认错误提示。你可以自定义错误处理逻辑。

```vue
<CustomUpload 
  :maxSize="5"
  :accept="'image/*'"
  @errorMessage="handleError"
/>

<script>
export default {
  methods: {
    handleError(error) {
      // error.type: 'maxSize' | 'fileType'
      // error.value: 对应的值（maxSize 时是限制大小，fileType 时是 accept 值）
      
      if (error.type === 'maxSize') {
        this.$message.error(`文件大小不能超过 ${error.value}MB`)
      } else if (error.type === 'fileType') {
        this.$message.error('文件类型不支持')
      }
    }
  }
}
</script>
```

**注意**：如果不监听 `errorMessage` 事件，组件会使用默认的错误提示（需要项目中配置了 `$message` 和国际化）。

## 使用示例

### 基础用法

#### 图片上传（单选）

```vue
<template>
  <CustomUpload
    :accept="'image/*'"
    :maxSize="5"
    @upload="handleImageUpload"
  />
</template>

<script>
export default {
  methods: {
    handleImageUpload({ files, showUploadLoading }) {
      // files 在单选时为 File 对象
      console.log('上传的图片:', files)
      showUploadLoading(true)
      this.uploadToServer(files).finally(() => showUploadLoading(false))
    },
    async uploadToServer(file) {
      const formData = new FormData()
      formData.append('file', file)
      
      try {
        const response = await this.$http.post('/api/upload', formData)
        console.log('上传成功:', response.data)
      } catch (error) {
        console.error('上传失败:', error)
      }
    }
  }
}
</script>
```

#### 文件上传（单选）

```vue
<template>
  <CustomUpload
    :accept="'application/pdf'"
    :maxSize="20"
    upload-text="请上传 PDF 文件"
    @upload="handleFileUpload"
  />
</template>
```

#### 多文件上传

```vue
<template>
  <CustomUpload
    :accept="['image/*', 'application/pdf']"
    :multiple="true"
    :maxSize="10"
    @upload="handleMultipleUpload"
  />
</template>

<script>
export default {
  methods: {
    handleMultipleUpload({ files }) {
      // files 是 File[] 数组
      console.log('上传的文件数量:', files.length)
      files.forEach((file, index) => {
        console.log(`文件 ${index + 1}:`, file.name)
      })
    }
  }
}
</script>
```

### 内联模式（content 插槽）

使用 `content` 插槽可自定义上传触发区域，组件会变为内联布局，不显示默认加号和文案：

```vue
<template>
  <CustomUpload :accept="'image/*'" @upload="handleUpload">
    <template #content>
      <b-button variant="outline-primary" size="sm">选择图片</b-button>
    </template>
  </CustomUpload>
</template>
```

### 自定义上传文案

```vue
<template>
  <CustomUpload
    :accept="'image/*'"
    upload-text="将文件拖到此处，或<em>点击上传</em>"
    @upload="handleUpload"
  />
</template>
```

### 限制文件类型

```vue
<!-- 只允许上传 Excel 文件 -->
<CustomUpload
  :accept="['.xlsx', '.xls']"
  upload-text="请上传 Excel 文件"
  @upload="handleUpload"
/>

<!-- 只允许上传图片和 PDF -->
<CustomUpload
  :accept="['image/*', 'application/pdf']"
  upload-text="支持图片和 PDF 文件"
  @upload="handleUpload"
/>
```

### 自定义错误处理

```vue
<template>
  <CustomUpload
    :accept="'image/*'"
    :maxSize="5"
    @upload="handleUpload"
    @errorMessage="handleCustomError"
  />
</template>

<script>
export default {
  methods: {
    handleUpload({ files }) {
      console.log('上传成功:', files)
    },
    handleCustomError(error) {
      if (error.type === 'maxSize') {
        // 自定义文件大小错误提示
        this.$message.error(`文件大小不能超过 ${error.value}MB，请重新选择`)
      } else if (error.type === 'fileType') {
        // 自定义文件类型错误提示
        this.$message.error('文件类型错误')
      }
    }
  }
}
</script>
```

### 完整示例

```vue
<template>
  <div>
    <h3>图片上传</h3>
    <CustomUpload
      :accept="'image/*'"
      :maxSize="5"
      @upload="handleImageUpload"
      @clear="handleImageClear"
      @errorMessage="handleError"
    />

    <h3>文件上传（多选）</h3>
    <CustomUpload
      :accept="['application/pdf', '.doc', '.docx']"
      :multiple="true"
      :maxSize="20"
      upload-text="支持 PDF、Word 文档"
      @upload="handleFileUpload"
      @errorMessage="handleError"
    />
  </div>
</template>

<script>
import CustomUpload from '@/components/CustomUpload/CustomUpload.vue'

export default {
  components: {
    CustomUpload
  },
  methods: {
    handleImageUpload({ files, showUploadLoading }) {
      console.log('图片上传:', files)
      showUploadLoading(true)
      this.uploadToServer(files).finally(() => showUploadLoading(false))
    },
    handleImageClear() {
      console.log('图片已清除')
    },
    handleFileUpload({ files }) {
      console.log('文件上传:', files)
      // 批量上传
      files.forEach(file => {
        this.uploadToServer(file)
      })
    },
    handleError(error) {
      if (error.type === 'maxSize') {
        this.$message.error(`文件大小不能超过 ${error.value}MB`)
      } else if (error.type === 'fileType') {
        this.$message.error('文件类型不支持，请重新选择')
      }
    },
    async uploadToServer(file) {
      const formData = new FormData()
      formData.append('file', file)
      
      try {
        const response = await this.$http.post('/api/upload', formData)
        console.log('上传成功:', response.data)
      } catch (error) {
        console.error('上传失败:', error)
      }
    }
  }
}
</script>
```

## 注意事项

1. **图片预览**：仅在单选模式且 `showThumbnail` 为 `true` 时显示图片预览
2. **Loading**：可通过 `upload` 回调中的 `showUploadLoading(true/false)` 或 ref 调用 `showUploadLoading` 控制；尺寸由 `loadingSize`（px）控制
3. **文件大小**：单位为 MB，超过限制会触发 `errorMessage` 事件或显示默认错误提示
4. **文件类型验证**：会根据 `accept` 参数自动验证文件类型
5. **内存管理**：组件会自动释放图片预览 URL，避免内存泄漏
6. **拖拽上传**：支持将文件拖拽到组件区域进行上传
7. **清除功能**：图片预览模式下，悬停图片会显示删除按钮，点击可清除预览并触发 `clear` 事件
8. **错误处理**：如果监听了 `errorMessage` 事件，组件不会显示默认错误提示，需要自行处理错误信息
9. **upload 返回值**：`upload` 事件回调参数为 `{ files, showUploadLoading }`，其中 `files` 在单选时为 `File` 对象，多选时为 `File[]`；`showUploadLoading` 用于在请求过程中控制组件内 Loading 显示

## 样式自定义

组件使用 scoped 样式，根元素类名：
- 默认模式：`custom-upload`
- 使用 `content` 插槽时：`custom-upload-inline`（内联布局，不占满宽高）

如需自定义样式，可以通过以下方式：

```vue
<style>
/* 全局样式覆盖 */
.custom-upload {
  border-color: #your-color;
  min-height: 200px; /* 自定义最小高度 */
}

/* 内联模式（使用 content 插槽时） */
.custom-upload-inline {
  /* 按需覆盖 */
}

.custom-upload .upload-text {
  color: #your-color;
  font-size: 14px;
}

.custom-upload .image-preview .preview-overlay {
  background-color: rgba(0, 0, 0, 0.6); /* 自定义遮罩层透明度 */
}
</style>
```

## 类型说明

### 上传类型自动识别

组件会根据 `accept` 参数自动识别上传类型：

- **图片类型**：当 `accept` 中所有类型都是图片类型时，`uploadType` 为 `'image'`
- **文件类型**：其他情况 `uploadType` 为 `'file'`

支持的图片类型识别：
- MIME 类型：`image/*`、`image/jpeg`、`image/png` 等
- 扩展名：`.jpg`、`.jpeg`、`.png`、`.gif`、`.bmp`、`.webp`、`.svg`、`.ico`

### upload 回调 payload 结构

`upload` 事件回调参数结构：

```typescript
interface UploadPayload {
  files: File | File[];           // 单选为 File，多选为 File[]
  showUploadLoading: (val: boolean) => void;  // 控制组件内 Loading
}
```

### 错误对象结构

`errorMessage` 事件返回的错误对象结构：

```typescript
interface ErrorInfo {
  type: 'maxSize' | 'fileType';  // 错误类型
  value: any;                     // 错误值
}

// maxSize 错误示例
{
  type: 'maxSize',
  value: 10  // 限制的文件大小（MB）
}

// fileType 错误示例
{
  type: 'fileType',
  value: 'image/*'  // accept 的值
}
```

## 错误提示

### 默认错误提示

如果未监听 `errorMessage` 事件，组件会使用默认错误提示（需要项目中配置了 `$message` 和国际化）：

- 文件大小超过限制：使用 `uploadFileSizeLimit` 国际化文本
- 文件类型不支持：使用 `uploadFileTypeSupported` 国际化文本

### 自定义错误提示

通过监听 `errorMessage` 事件，可以完全自定义错误处理逻辑：

```vue
<CustomUpload @errorMessage="handleError" />

<script>
export default {
  methods: {
    handleError(error) {
      // 完全自定义错误处理
      if (error.type === 'maxSize') {
        // 你的自定义逻辑
      } else if (error.type === 'fileType') {
        // 你的自定义逻辑
      }
    }
  }
}
</script>
```

## 浏览器兼容性

- Chrome/Edge (最新版本)
- Firefox (最新版本)
- Safari (最新版本)
- 不支持 IE

## 更新日志

### v1.1.0
- ✨ 新增 `errorMessage` 事件，支持自定义错误处理
- 🔧 优化 `upload` 事件返回值：单选返回对象，多选返回数组
- 📝 完善文档说明

### v1.0.0
- 🎉 初始版本
- ✅ 支持图片和文件上传
- ✅ 支持拖拽上传
- ✅ 支持图片预览
- ✅ 支持文件类型和大小验证
